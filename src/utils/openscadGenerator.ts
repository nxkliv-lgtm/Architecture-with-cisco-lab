/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface OpenSCADExportOptions {
  includeBasement: boolean;
  includeGround: boolean;
  includeFirst: boolean;
  includeSecond: boolean;
  includeRoof: boolean;
  includeSite: boolean;
  includeElevator: boolean;
  includeFurniture: boolean;
  includeITRacks: boolean;
  includeNetwork: boolean;
  cutawayMode: boolean;
  scaleMode: 'meters' | 'mm_1_100' | 'mm_1_200';
  explodedSeparation: number; // 0 to 10 meters
}

export function generateOpenSCADCode(options: OpenSCADExportOptions): string {
  const scaleMultiplier =
    options.scaleMode === 'mm_1_100'
      ? 10.0 // 1 meter = 10mm in 1:100 scale
      : options.scaleMode === 'mm_1_200'
      ? 5.0 // 1 meter = 5mm in 1:200 scale
      : 1.0; // 1:1 scale (meters)

  const timestamp = new Date().toISOString();

  return `// ====================================================================
// 3D MODERN CORPORATE HEADQUARTERS & IT INFRASTRUCTURE
// Parametric Architectural OpenSCAD CAD Model
// Generated: ${timestamp}
// Coordinate Convention: X = Width (East-West), Y = Depth (North-South), Z = Height (Elevation)
// Units: ${options.scaleMode === 'meters' ? 'Meters (1:1)' : 'Millimeters (3D Print Scale)'}
// ====================================================================

$fn = 24;

/* [Global Display & Cutaway Controls] */
// Master scale multiplier (1.0 = architectural meters, 10.0 = 1:100 mm scale for 3D printing)
scale_factor = ${scaleMultiplier.toFixed(2)};

// Architectural isometric cutaway: removes front-right facade to reveal interior rooms & MDF
cutaway_enabled = ${options.cutawayMode ? 'true' : 'false'};

// Exploded floor separation distance (meters before scaling)
exploded_separation = ${options.explodedSeparation.toFixed(1)};

/* [Floor Visibility Switches] */
show_site = ${options.includeSite ? 'true' : 'false'};
show_basement = ${options.includeBasement ? 'true' : 'false'};
show_ground = ${options.includeGround ? 'true' : 'false'};
show_first = ${options.includeFirst ? 'true' : 'false'};
show_second = ${options.includeSecond ? 'true' : 'false'};
show_roof = ${options.includeRoof ? 'true' : 'false'};

/* [Systems & MEP Visibility] */
show_elevator = ${options.includeElevator ? 'true' : 'false'};
show_it_equipment = ${options.includeITRacks ? 'true' : 'false'};
show_furniture = ${options.includeFurniture ? 'true' : 'false'};
show_network_conduits = ${options.includeNetwork ? 'true' : 'false'};

// --- MATERIAL COLORS ---
c_concrete_dark  = [0.22, 0.25, 0.30, 1.0];
c_concrete_white = [0.88, 0.90, 0.93, 1.0];
c_glass          = [0.55, 0.75, 0.90, 0.4];
c_glass_cutaway  = [0.60, 0.80, 0.95, 0.25];
c_aluminum_dark  = [0.15, 0.17, 0.20, 1.0];
c_aluminum_light = [0.72, 0.75, 0.78, 1.0];
c_server_rack    = [0.10, 0.12, 0.15, 1.0];
c_server_glow    = [0.15, 0.70, 0.95, 1.0];
c_fiber_backbone = [0.06, 0.78, 0.95, 1.0];
c_cat6_cabling   = [0.20, 0.50, 0.95, 1.0];
c_wood_desk      = [0.80, 0.72, 0.62, 1.0];
c_wood_walnut    = [0.45, 0.32, 0.22, 1.0];
c_chair_fabric   = [0.20, 0.22, 0.25, 1.0];
c_green_foliage  = [0.22, 0.48, 0.28, 1.0];

// --- MASTER ASSEMBLY CALL ---
scale([scale_factor, scale_factor, scale_factor]) {
    assembly();
}

// ====================================================================
// TOP-LEVEL ASSEMBLY WITH CSG CUTAWAY
// ====================================================================
module assembly() {
    if (cutaway_enabled) {
        difference() {
            building_full_geometry();
            // Isometric cutaway subtractive volume (removing front-right quadrant)
            translate([8, 6, 6])
                cube([26, 16, 28], center=true);
        }
    } else {
        building_full_geometry();
    }
}

module building_full_geometry() {
    if (show_site) site_and_plaza();
    if (show_elevator) central_elevator_system();
    if (show_basement) floor_basement_mdf();
    if (show_ground) floor_ground();
    if (show_first) floor_first();
    if (show_second) floor_second();
    if (show_roof) floor_roof();
    if (show_network_conduits) network_infrastructure();
}

// ====================================================================
// SITE CONTEXT & URBAN PLAZA
// ====================================================================
module site_and_plaza() {
    // Ground site asphalt
    color([0.15, 0.17, 0.20])
    translate([0, 0, -0.1])
        cube([64, 48, 0.1], center=true);

    // Architectural paved plaza
    color([0.30, 0.34, 0.38])
    translate([0, 0, -0.04])
        cube([44, 32, 0.08], center=true);

    // Basement earth retaining excavation perimeter
    color(c_concrete_dark)
    translate([0, 0, -2.2])
    difference() {
        cube([34, 22, 4.4], center=true);
        cube([32.2, 20.2, 4.5], center=true);
    }

    // Perimeter architectural trees
    tree_positions = [
        [-19, 14], [-12, 14], [12, 14], [19, 14],
        [-19, -13], [-19, 0], [19, -13], [19, 0]
    ];
    for (p = tree_positions) {
        translate([p[0], p[1], 0]) tree_asset();
    }
}

module tree_asset() {
    // Trunk
    color([0.35, 0.25, 0.18])
    translate([0, 0, 1.2])
        cylinder(r1=0.2, r2=0.15, h=2.4, center=true);
    // Stylized low-poly crown
    color(c_green_foliage)
    translate([0, 0, 3.2])
        cylinder(r1=1.8, r2=0.2, h=3.2, center=true);
}

// ====================================================================
// CENTRAL ELEVATOR & CIRCULATION CORE
// ====================================================================
module central_elevator_system() {
    shaft_w = 2.7;
    shaft_d = 2.5;
    col_h = 18.2;
    z_center = 4.9;

    // 4 Corner structural mullions
    color(c_aluminum_dark) {
        for (x = [-shaft_w/2, shaft_w/2]) {
            for (y = [-shaft_d/2, shaft_d/2]) {
                translate([x, y, z_center])
                    cube([0.12, 0.12, col_h], center=true);
            }
        }
    }

    // Glass shaft walls (Back, Left, Right)
    color(c_glass) {
        // Rear wall
        translate([0, -shaft_d/2, z_center])
            cube([shaft_w, 0.04, col_h], center=true);
        // Left wall
        translate([-shaft_w/2, 0, z_center])
            cube([0.04, shaft_d, col_h], center=true);
        // Right wall
        translate([shaft_w/2, 0, z_center])
            cube([0.04, shaft_d, col_h], center=true);
    }

    // Observation Elevator Car
    color(c_aluminum_light)
    translate([0, 0, 1.4]) {
        // Cab floor and ceiling
        translate([0, 0, -1.3]) cube([2.2, 2.0, 0.15], center=true);
        translate([0, 0, 1.3])  cube([2.2, 2.0, 0.15], center=true);
        // Cab glass body
        color(c_glass)
            cube([2.1, 1.9, 2.4], center=true);
    }

    // Central Circulation Staircase (Basement to 2nd Floor)
    stairs_flight(3.2, 0, -4.2, 4.2);
    stairs_flight(3.2, 0, 0.0, 4.2);
    stairs_flight(3.2, 0, 4.2, 4.2);
}

module stairs_flight(x, y, z_base, height) {
    steps = 14;
    step_w = 1.4;
    step_d = 3.4 / steps;
    step_h = height / steps;

    color(c_concrete_white)
    translate([x, y - 1.7, z_base]) {
        for (i = [0 : steps - 1]) {
            translate([0, i * step_d + step_d/2, i * step_h + step_h/2])
                cube([step_w, step_d, (i + 1) * step_h], center=true);
        }
    }
}

// ====================================================================
// BASEMENT LEVEL (-4.2m): IT SERVER ROOM & MDF
// ====================================================================
module floor_basement_mdf() {
    base_z = -4.2 - (exploded_separation * 1.5);

    // Foundation slab
    color(c_concrete_dark)
    translate([0, 0, base_z - 0.2])
        cube([32, 20, 0.4], center=true);

    // Server Room Raised Floor Tiles
    color([0.25, 0.28, 0.32])
    translate([0, 0, base_z + 0.02])
        cube([31.8, 19.8, 0.04], center=true);

    if (show_it_equipment) {
        // Server Rack Row A (X: 3.5 to 8.0, Y: -2.5)
        for (i = [0 : 3]) {
            server_rack(3.5 + i * 1.5, -2.5, base_z);
        }
        // Server Rack Row B (X: 3.5 to 8.0, Y: 2.5)
        for (i = [0 : 3]) {
            server_rack(3.5 + i * 1.5, 2.5, base_z);
        }
        // Core Switch Cluster (X: -2.5, Y: 0)
        core_switch_rack(-2.5, 0, base_z);
        // Firewall HA Appliance (X: 1.5, Y: 0)
        core_switch_rack(1.5, 0, base_z);
        // MDF Main Rack (X: -6.0, Y: 0)
        server_rack(-6.0, 0, base_z);

        // UPS Cabinets (X: -12.0, -10.4, Y: -3.0)
        ups_cabinet(-12.0, -3.0, base_z);
        ups_cabinet(-10.4, -3.0, base_z);

        // CRAC HVAC Units (X: 12.0, Y: -3.0 and 2.5)
        crac_unit(12.0, -3.0, base_z);
        crac_unit(12.0, 2.5, base_z);

        // NOC Video Display Wall (X: -6.0, Y: -8.5)
        noc_display_wall(-6.0, -8.5, base_z);
    }

    if (show_furniture) {
        // NOC console desk and chair
        office_workstation(-6.0, -6.5, base_z);
    }
}

// ====================================================================
// GROUND FLOOR (0.0m): ROOMS 01, 02, 03
// ====================================================================
module floor_ground() {
    base_z = 0.0;

    // Floor Slab
    color(c_concrete_white)
    translate([0, 0, base_z - 0.2])
        cube([32, 20, 0.4], center=true);

    // Floor Finish
    color([0.38, 0.42, 0.48])
    translate([0, 0, base_z + 0.02])
        cube([31.8, 19.8, 0.04], center=true);

    // IDF Cabinet Ground Floor
    if (show_it_equipment) {
        idf_cabinet(-3.2, 1.5, base_z + 1.8);
    }

    // Glass Interior Partitions
    color(c_glass) {
        // Room 01 Wall
        translate([-4.5, 4.5, base_z + 1.8]) cube([0.08, 8.5, 3.6], center=true);
        // Room 02 Wall
        translate([0, -2.5, base_z + 1.8])    cube([9.0, 0.08, 3.6], center=true);
        // Room 03 Wall
        translate([4.5, 4.5, base_z + 1.8])  cube([0.08, 8.5, 3.6], center=true);
    }

    if (show_furniture) {
        // Room 01 (West: Client Reception & 4 Desks)
        for (i = [0 : 1]) {
            for (j = [0 : 1]) {
                office_workstation(-12 + i * 2.8, 2 + j * 3, base_z);
            }
        }
        // Reception counter desk
        color(c_aluminum_dark)
        translate([-8.5, 6.5, base_z + 0.55])
            cube([3.2, 0.7, 1.1], center=true);

        // Room 02 (Center: 6 Collaboration Workstations)
        for (i = [-1 : 1]) {
            office_workstation(i * 2.5, -6.5, base_z);
            office_workstation(i * 2.5, -4.8, base_z);
        }

        // Room 03 (East: 4 Finance Workstations)
        for (i = [0 : 1]) {
            for (j = [0 : 1]) {
                office_workstation(8.5 + i * 2.8, 2 + j * 3, base_z);
            }
        }
    }
}

// ====================================================================
// FIRST FLOOR (4.2m): ROOMS 04, 05, 06
// ====================================================================
module floor_first() {
    base_z = 4.2 + (exploded_separation * 1.0);

    // Floor Slab
    color(c_concrete_white)
    translate([0, 0, base_z - 0.2])
        cube([32, 20, 0.4], center=true);

    // Floor Finish
    color([0.34, 0.38, 0.44])
    translate([0, 0, base_z + 0.02])
        cube([31.8, 19.8, 0.04], center=true);

    // IDF Cabinet First Floor
    if (show_it_equipment) {
        idf_cabinet(-3.2, 1.5, base_z + 1.8);
    }

    // Glass Partitions
    color(c_glass) {
        translate([-4.5, 4.5, base_z + 1.8]) cube([0.08, 8.5, 3.6], center=true);
        translate([0, -2.5, base_z + 1.8])    cube([9.0, 0.08, 3.6], center=true);
        translate([4.5, 4.5, base_z + 1.8])  cube([0.08, 8.5, 3.6], center=true);
    }

    if (show_furniture) {
        // Room 04 (West: 6 Software Engineering Workstations)
        for (i = [0 : 2]) {
            for (j = [0 : 1]) {
                office_workstation(-13 + i * 2.2, 2 + j * 3.2, base_z);
            }
        }

        // Room 05 (Center: 10-person Executive Conference Suite)
        conference_suite(0, -6.0, base_z, 5.2, 1.6);

        // Room 06 (East: 6 Systems Testing Workstations)
        for (i = [0 : 2]) {
            for (j = [0 : 1]) {
                office_workstation(8 + i * 2.2, 2 + j * 3.2, base_z);
            }
        }
    }
}

// ====================================================================
// SECOND FLOOR (8.4m): ROOMS 07, 08, 09
// ====================================================================
module floor_second() {
    base_z = 8.4 + (exploded_separation * 2.0);

    // Floor Slab
    color(c_concrete_white)
    translate([0, 0, base_z - 0.2])
        cube([32, 20, 0.4], center=true);

    // Floor Finish
    color([0.30, 0.35, 0.42])
    translate([0, 0, base_z + 0.02])
        cube([31.8, 19.8, 0.04], center=true);

    // IDF Cabinet Second Floor
    if (show_it_equipment) {
        idf_cabinet(-3.2, 1.5, base_z + 1.8);
    }

    // Glass Partitions
    color(c_glass) {
        translate([-4.5, 4.5, base_z + 1.8]) cube([0.08, 8.5, 3.6], center=true);
        translate([0, -2.5, base_z + 1.8])    cube([9.0, 0.08, 3.6], center=true);
        translate([4.5, 4.5, base_z + 1.8])  cube([0.08, 8.5, 3.6], center=true);
    }

    if (show_furniture) {
        // Room 07 (West: Executive Suite Walnut Desk & Slat Wall)
        color(c_wood_walnut)
        translate([-10, 3.0, base_z + 0.74])
            cube([2.4, 1.1, 0.08], center=true);
        color(c_aluminum_dark)
        translate([-10.5, 8.8, base_z + 1.7])
            cube([7.0, 0.05, 3.4], center=true);

        // Room 08 (Center: 12-person Strategic Boardroom Table)
        conference_suite(0, -6.0, base_z, 6.0, 1.8);

        // Room 09 (East: 6 Product UX Workstations)
        for (i = [0 : 2]) {
            for (j = [0 : 1]) {
                office_workstation(8 + i * 2.2, 2 + j * 3.2, base_z);
            }
        }
    }
}

// ====================================================================
// ROOF LEVEL (12.6m): PARAPET, PENTHOUSE & HVAC CHILLERS
// ====================================================================
module floor_roof() {
    base_z = 12.6 + (exploded_separation * 3.0);

    // Roof Slab
    color(c_concrete_white)
    translate([0, 0, base_z + 0.2])
        cube([32.4, 20.4, 0.4], center=true);

    // Perimeter architectural parapet
    color(c_aluminum_dark) {
        translate([0, 10.1, base_z + 0.8])   cube([32.4, 0.3, 0.8], center=true);
        translate([0, -10.1, base_z + 0.8])  cube([32.4, 0.3, 0.8], center=true);
        translate([-16.1, 0, base_z + 0.8])  cube([0.3, 20.4, 0.8], center=true);
        translate([16.1, 0, base_z + 0.8])   cube([0.3, 20.4, 0.8], center=true);
    }

    // Elevator Machine Room Penthouse
    color(c_aluminum_dark)
    translate([0, 0, base_z + 1.5])
        cube([4.2, 3.8, 2.2], center=true);

    // Rooftop HVAC Industrial Chillers
    for (c = [-1, 1]) {
        translate([c * 8.5, -4.0, base_z + 1.2]) {
            color(c_aluminum_light)
                cube([3.2, 2.2, 1.6], center=true);
            // Fan Cowlings
            color(c_aluminum_dark) {
                for (f = [-0.8, 0, 0.8]) {
                    translate([f, 0, 0.85])
                        cylinder(r=0.45, h=0.2, center=true);
                }
            }
        }
    }
}

// ====================================================================
// ENTERPRISE NETWORK INFRASTRUCTURE (FIBER RISER & CAT6 DROPS)
// ====================================================================
module network_infrastructure() {
    // Vertical Cable Riser Conduit (Steel Tray)
    color(c_aluminum_dark)
    translate([-2.0, 1.5, 4.0])
        cube([0.35, 0.25, 14.5], center=true);

    // Glowing Fiber Optic Vertical Backbone Cable
    color(c_fiber_backbone)
    translate([-2.0, 1.5, 4.0])
        cylinder(r=0.06, h=14.5, center=true);

    // IDF Horizontal Feed Drops
    color(c_fiber_backbone) {
        for (z_f = [-2.5, 1.8, 6.0, 10.2]) {
            translate([-2.6, 1.5, z_f])
                rotate([0, 90, 0])
                    cylinder(r=0.04, h=1.2, center=true);
        }
    }

    // Cat6 Horizontal Trays running to office wings
    color(c_cat6_cabling) {
        // Ground floor tray branch
        translate([-8.0, 4.5, 3.4]) cube([12.0, 0.15, 0.1], center=true);
        translate([8.0, 4.5, 3.4])  cube([12.0, 0.15, 0.1], center=true);
        // 1st floor tray branch
        translate([-8.0, 4.5, 7.6]) cube([12.0, 0.15, 0.1], center=true);
        translate([8.0, 4.5, 7.6])  cube([12.0, 0.15, 0.1], center=true);
        // 2nd floor tray branch
        translate([-8.0, 4.5, 11.8]) cube([12.0, 0.15, 0.1], center=true);
        translate([8.0, 4.5, 11.8])  cube([12.0, 0.15, 0.1], center=true);
    }
}

// ====================================================================
// PARAMETRIC IT & OFFICE EQUIPMENT SUB-MODULES
// ====================================================================
module server_rack(x, y, z) {
    translate([x, y, z + 1.1]) {
        // Rack Steel Chassis
        color(c_server_rack)
            cube([0.8, 1.0, 2.2], center=true);
        // Front LED telemetry glow strip
        color(c_server_glow)
        translate([0, 0.51, 0])
            cube([0.65, 0.02, 1.9], center=true);
    }
}

module core_switch_rack(x, y, z) {
    translate([x, y, z + 1.1]) {
        color(c_server_rack)
            cube([0.9, 1.1, 2.2], center=true);
        color(c_fiber_backbone)
        translate([0, 0.56, 0.4])
            cube([0.7, 0.02, 0.6], center=true);
    }
}

module ups_cabinet(x, y, z) {
    translate([x, y, z + 1.0]) {
        color([0.20, 0.22, 0.25])
            cube([1.2, 0.9, 2.0], center=true);
        color([0.1, 0.8, 0.3])
        translate([0, 0.46, 0.5])
            cube([0.8, 0.02, 0.15], center=true);
    }
}

module crac_unit(x, y, z) {
    translate([x, y, z + 1.25]) {
        color(c_aluminum_light)
            cube([1.4, 1.1, 2.5], center=true);
        color(c_aluminum_dark)
        translate([0, 0.56, 0.6])
            cube([1.1, 0.02, 0.8], center=true);
    }
}

module noc_display_wall(x, y, z) {
    translate([x, y, z + 1.8]) {
        color(c_aluminum_dark)
            cube([6.0, 0.15, 2.8], center=true);
        color(c_server_glow)
        translate([0, 0.09, 0])
            cube([5.6, 0.02, 2.4], center=true);
    }
}

module idf_cabinet(x, y, z) {
    translate([x, y, z]) {
        color(c_server_rack)
            cube([0.6, 0.5, 0.9], center=true);
        color(c_fiber_backbone)
        translate([0, 0.26, 0])
            cube([0.45, 0.02, 0.7], center=true);
    }
}

module office_workstation(x, y, z) {
    translate([x, y, z]) {
        // Desktop
        color(c_wood_desk)
        translate([0, 0, 0.72])
            cube([1.4, 0.75, 0.04], center=true);
        // Steel legs
        color(c_aluminum_dark) {
            translate([-0.65, 0, 0.36]) cube([0.05, 0.65, 0.72], center=true);
            translate([0.65, 0, 0.36])  cube([0.05, 0.65, 0.72], center=true);
        }
        // Dual LCD Monitors
        color(c_aluminum_dark) {
            translate([-0.3, -0.2, 1.0]) cube([0.5, 0.04, 0.32], center=true);
            translate([0.3, -0.2, 1.0])  cube([0.5, 0.04, 0.32], center=true);
        }
        // Ergonomic Chair
        color(c_chair_fabric)
        translate([0, 0.45, 0.45]) {
            cube([0.48, 0.48, 0.08], center=true);
            translate([0, 0.22, 0.3]) cube([0.44, 0.06, 0.5], center=true);
        }
    }
}

module conference_suite(x, y, z, length, width) {
    translate([x, y, z]) {
        // Conference Table
        color(c_wood_walnut)
        translate([0, 0, 0.74])
            cube([length, width, 0.06], center=true);
        // Table Base Pedestals
        color(c_aluminum_dark) {
            translate([-length * 0.3, 0, 0.37]) cube([0.4, width * 0.5, 0.74], center=true);
            translate([length * 0.3, 0, 0.37])  cube([0.4, width * 0.5, 0.74], center=true);
        }
        // AV Presentation Wall Screen
        color(c_aluminum_dark)
        translate([0, -3.6, 2.0])
            cube([2.8, 0.05, 1.4], center=true);
        color(c_server_glow)
        translate([0, -3.57, 2.0])
            cube([2.7, 0.01, 1.3], center=true);
    }
}
`;
}
