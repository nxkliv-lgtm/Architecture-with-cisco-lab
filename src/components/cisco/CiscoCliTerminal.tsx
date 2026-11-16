import {
  Check,
  ChevronRight,
  Copy,
  Info,
  RotateCcw,
  Sparkles,
  Terminal as TerminalIcon,
  Trash2,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import {
  CliSessionState,
  executeCiscoCommand,
  getPrompt,
} from '../../simulation/ciscoIosParser';
import { CiscoDevice } from '../../types';

interface CiscoCliTerminalProps {
  device: CiscoDevice;
  allDevices: CiscoDevice[];
  onUpdateDevice: (updated: CiscoDevice) => void;
  onSelectOtherDevice: (deviceId: string) => void;
  onClose?: () => void;
}

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'system';
  text: string;
  prompt?: string;
}

export const CiscoCliTerminal: React.FC<CiscoCliTerminalProps> = ({
  device,
  allDevices,
  onUpdateDevice,
  onSelectOtherDevice,
  onClose,
}) => {
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // CLI session state
  const [session, setSession] = useState<CliSessionState>({
    deviceId: device.id,
    mode: 'user',
  });

  // Terminal scroll history
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 'banner-1',
      type: 'system',
      text: `Cisco IOS Software, ${device.model} Software (UNIVERSALK9-M)\nTechnical Support: http://www.cisco.com/techsupport\nCompiled 2026 by prod_rel_team\n\nPress RETURN or enter "?" to view available commands.\n`,
    },
  ]);

  const [inputVal, setInputVal] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [copied, setCopied] = useState<boolean>(false);

  // When selected device changes, reset session and banner
  useEffect(() => {
    setSession({
      deviceId: device.id,
      mode: 'user',
    });
    setLines([
      {
        id: `banner-${device.id}`,
        type: 'system',
        text: `--- Connected to ${device.hostname} (${device.model}) ---\nType "?" or "help" for Cisco IOS command summary.\n`,
      },
    ]);
  }, [device.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  // Focus input on mount and click
  useEffect(() => {
    inputRef.current?.focus();
  }, [device.id]);

  const currentPrompt = getPrompt(device, session);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const commandText = inputVal.trim();
    if (!commandText) {
      // Just enter
      setLines((prev) => [
        ...prev,
        {
          id: `line-${Date.now()}`,
          type: 'input',
          text: '',
          prompt: currentPrompt,
        },
      ]);
      return;
    }

    // Add to history
    setHistory((prev) => [...prev, commandText]);
    setHistoryIndex(-1);

    // Execute command
    const result = executeCiscoCommand(commandText, device, session, allDevices);

    if (result.clearScreen) {
      setLines([]);
      setSession(result.newSession);
      setInputVal('');
      return;
    }

    const newLines: TerminalLine[] = [
      ...lines,
      {
        id: `in-${Date.now()}`,
        type: 'input',
        text: commandText,
        prompt: currentPrompt,
      },
    ];

    if (result.output) {
      newLines.push({
        id: `out-${Date.now()}`,
        type: 'output',
        text: result.output,
      });
    }

    setLines(newLines);
    setSession(result.newSession);
    setInputVal('');

    if (result.updatedDevice) {
      onUpdateDevice(result.updatedDevice);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInputVal(history[nextIdx] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= history.length) {
        setHistoryIndex(-1);
        setInputVal('');
      } else {
        setHistoryIndex(nextIdx);
        setInputVal(history[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple tab auto-complete
      const current = inputVal.toLowerCase();
      const candidates = [
        'enable',
        'configure terminal',
        'show running-config',
        'show vlan brief',
        'show interfaces trunk',
        'show ip route',
        'show ip interface brief',
        'vlan ',
        'interface ',
        'switchport mode ',
        'switchport access vlan ',
        'ip address ',
        'no shutdown',
        'exit',
      ];
      const match = candidates.find((c) => c.startsWith(current));
      if (match) {
        setInputVal(match);
      }
    }
  };

  const handleQuickCommand = (cmd: string) => {
    setInputVal(cmd);
    inputRef.current?.focus();
  };

  const handleCopyConfig = () => {
    navigator.clipboard.writeText(device.runningConfig);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetDevice = () => {
    if (window.confirm(`Reset ${device.hostname} configuration to factory defaults?`)) {
      setSession({ deviceId: device.id, mode: 'user' });
      setLines([
        {
          id: `reset-${Date.now()}`,
          type: 'system',
          text: `%SYS-5-CONFIG_NVRAM: Cleared NVRAM configuration.\nSystem initializing defaults...\n${device.hostname}>`,
        },
      ]);
    }
  };

  // Filter only configurable devices
  const configurableDevices = allDevices.filter((d) => d.isConfigurable);

  return (
    <div className="flex flex-col w-full h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden font-mono text-xs shadow-2xl">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-emerald-400" />
          <span className="font-bold text-slate-100">Cisco IOS CLI Console</span>

          {/* Device Switcher Dropdown */}
          <select
            value={device.id}
            onChange={(e) => onSelectOtherDevice(e.target.value)}
            className="ml-2 bg-slate-950 text-sky-400 border border-slate-700 rounded px-2 py-1 text-xs font-mono font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            {configurableDevices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.hostname} ({d.model})
              </option>
            ))}
          </select>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyConfig}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
            title="Copy current running-config"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy run'}</span>
          </button>

          <button
            onClick={handleResetDevice}
            className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded cursor-pointer transition-colors"
            title="Reset to default configuration"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setLines([])}
            className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded cursor-pointer transition-colors"
            title="Clear Terminal Output"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Suggestion Pills */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/60 border-b border-slate-800/80 overflow-x-auto text-[11px]">
        <span className="text-slate-500 text-[10px] uppercase font-bold shrink-0">Common:</span>
        <button
          onClick={() => handleQuickCommand('enable')}
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
        >
          enable
        </button>
        <button
          onClick={() => handleQuickCommand('configure terminal')}
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
        >
          conf t
        </button>
        <button
          onClick={() => handleQuickCommand('show vlan brief')}
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer"
        >
          show vlan brief
        </button>
        <button
          onClick={() => handleQuickCommand('show interfaces trunk')}
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer"
        >
          show int trunk
        </button>
        <button
          onClick={() => handleQuickCommand('show ip route')}
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 cursor-pointer"
        >
          show ip route
        </button>
        <button
          onClick={() => handleQuickCommand('show running-config')}
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-emerald-300 cursor-pointer"
        >
          show run
        </button>
        <button
          onClick={() => handleQuickCommand('exit')}
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-rose-300 cursor-pointer"
        >
          exit
        </button>
      </div>

      {/* Terminal Output Area */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex-1 p-4 overflow-y-auto space-y-1 font-mono text-slate-200 cursor-text select-text bg-[#030712]"
      >
        {lines.map((line) => (
          <div key={line.id} className="leading-relaxed whitespace-pre-wrap break-words">
            {line.type === 'input' ? (
              <div className="flex items-start gap-1 text-slate-100">
                <span className="text-emerald-400 font-bold select-none">{line.prompt}</span>
                <span>{line.text}</span>
              </div>
            ) : line.type === 'system' ? (
              <div className="text-sky-400/90 text-[11px]">{line.text}</div>
            ) : (
              <div className="text-slate-300 text-[11px]">{line.text}</div>
            )}
          </div>
        ))}

        {/* Active Command Line Input */}
        <form onSubmit={handleSubmit} className="flex items-center gap-1 mt-1">
          <span className="text-emerald-400 font-bold select-none shrink-0">
            {currentPrompt}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            spellCheck={false}
            autoComplete="off"
            className="flex-1 bg-transparent text-slate-100 border-none outline-none font-mono text-xs p-0 m-0 focus:ring-0"
          />
        </form>

        <div ref={terminalEndRef} />
      </div>
    </div>
  );
};
