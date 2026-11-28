// Auto-generated from cleo-compiler/cleo_engine.ts — DO NOT EDIT DIRECTLY
(function(global){
"use strict";
const BUILTIN_GLOBALS = {
    '$PLAYER_CHAR': 8,
    '$PLAYER_ACTOR': 12,
    '$PLAYER_GROUP': 16,
    '$DEFAULT_WAIT_TIME': 24,
    '$ONMISSION': 1636,
    '$CAR': 4096,
    '$ACTOR': 4100,
    '$TEMP': 4104,
    '$POS_X': 4108,
    '$POS_Y': 4112,
    '$POS_Z': 4116,
    '$HEALTH': 4120,
    '$ARMOUR': 4124,
    '$MENU_PANEL': 4128,
    '$CHEAT_ACTIVE': 4132
};
const REVERSE_GLOBALS = Object.entries(BUILTIN_GLOBALS).reduce((acc, [k, v])=>{
    acc[v] = k;
    return acc;
}, {});
const MODEL_IDS = {
    '#NULL': 0,
    '#CJ': 0,
    '#LANDSTAL': 400,
    '#BRAVURA': 401,
    '#BUFFALO': 402,
    '#LINERUN': 403,
    '#PEREN': 404,
    '#SENTINEL': 405,
    '#DUMPER': 406,
    '#FIRETRUK': 407,
    '#TRASH': 408,
    '#STRETCH': 409,
    '#MANANA': 410,
    '#INFERNUS': 411,
    '#VOODOO': 412,
    '#PONY': 413,
    '#MULE': 414,
    '#CHEETAH': 415,
    '#AMBULAN': 416,
    '#LEVIATHN': 417,
    '#MOONBEAM': 418,
    '#ESPERANT': 419,
    '#TAXI': 420,
    '#WASHING': 421,
    '#BOBCAT': 422,
    '#MRWHOOP': 423,
    '#BFINJECT': 424,
    '#HUNTER': 425,
    '#PREMIER': 426,
    '#ENFORCER': 427,
    '#SECURICA': 428,
    '#BANSHEE': 429,
    '#PREDATOR': 430,
    '#BUS': 431,
    '#RHINO': 432,
    '#BARRACKS': 433,
    '#HOTKNIFE': 434,
    '#COACH': 437,
    '#CABBIE': 438,
    '#STALLION': 439,
    '#RUMPO': 440,
    '#RCBANDIT': 441,
    '#ROMERO': 442,
    '#PACKER': 443,
    '#MONSTER': 444,
    '#ADMIRAL': 445,
    '#SQUALO': 446,
    '#SEASPAR': 447,
    '#PIZZABOY': 448,
    '#TRAM': 449,
    '#TURISMO': 451,
    '#SPEEDER': 452,
    '#REEFER': 453,
    '#TROPIC': 454,
    '#FLATBED': 455,
    '#YANKEE': 456,
    '#CADDY': 457,
    '#SOLAIR': 458,
    '#TOPFUN': 459,
    '#SKIMMER': 460,
    '#PCJ600': 461,
    '#FAGGIO': 462,
    '#FREEWAY': 463,
    '#RCBARON': 464,
    '#RCRAIDER': 465,
    '#GLENDALE': 466,
    '#OCEANIC': 467,
    '#SANCHEZ': 468,
    '#SPARROW': 469,
    '#PATRIOT': 470,
    '#QUAD': 471,
    '#COASTG': 472,
    '#DINGHY': 473,
    '#HERMES': 474,
    '#SABRE': 475,
    '#RUSTLER': 476,
    '#ZR350': 477,
    '#WALTON': 478,
    '#REGINA': 479,
    '#COMET': 480,
    '#BMX': 481,
    '#BURRITO': 482,
    '#CAMPER': 483,
    '#MARQUIS': 484,
    '#BAGGAGE': 485,
    '#DOZER': 486,
    '#MAVERICK': 487,
    '#VCNMAV': 488,
    '#RANCHER': 489,
    '#FBIRANCH': 490,
    '#VIRGO': 491,
    '#GREENWOO': 492,
    '#JETMAX': 493,
    '#HOTRING': 494,
    '#SANDKING': 495,
    '#BLISTAC': 496,
    '#POLMAV': 497,
    '#BOXVILLE': 498,
    '#BENSON': 499,
    '#MESA': 500,
    '#RCGOBLIN': 501,
    '#HOTRINA': 502,
    '#HOTRINB': 503,
    '#BLOODRA': 504,
    '#RNCHLURE': 505,
    '#SUPERGT': 506,
    '#ELEGANT': 507,
    '#JOURNEY': 508,
    '#BIKE': 509,
    '#MTBIKE': 510,
    '#BEAGLE': 511,
    '#CROPDUST': 512,
    '#STUNT': 513,
    '#PETRO': 514,
    '#RDTRAIN': 515,
    '#NEBULA': 516,
    '#MAJESTIC': 517,
    '#BUCCANEE': 518,
    '#SHAMAL': 519,
    '#HYDRA': 520,
    '#FCR900': 521,
    '#NRG500': 522,
    '#COPBIKE': 523,
    '#CEMENT': 524,
    '#TOWTRUCK': 525,
    '#FORTUNE': 526,
    '#CADRONA': 527,
    '#FBITRUCK': 528,
    '#WILLARD': 529,
    '#FORKLIFT': 530,
    '#TRACTOR': 531,
    '#COMBINE': 532,
    '#FELTZER': 533,
    '#REMINGTN': 534,
    '#SLAMVAN': 535,
    '#BLADE': 536,
    '#FREIGHT': 537,
    '#STREAK': 538,
    '#VORTEX': 539,
    '#VINCENT': 540,
    '#BULLET': 541,
    '#CLOVER': 542,
    '#SADLER': 543,
    '#FIRELA': 544,
    '#HUSTLER': 545,
    '#INTRUDER': 546,
    '#PRIMO': 547,
    '#CARGOBOB': 548,
    '#TAMPA': 549,
    '#SUNRISE': 550,
    '#MERIT': 551,
    '#UTILITY': 552,
    '#NEVADA': 553,
    '#YOSEMITE': 554,
    '#WINDSOR': 555,
    '#MONSTERA': 556,
    '#MONSTERB': 557,
    '#URANUS': 558,
    '#JESTER': 559,
    '#SULTAN': 560,
    '#STRATUM': 561,
    '#ELEGY': 562,
    '#RAINDANC': 563,
    '#RCTIGER': 564,
    '#FLASH': 565,
    '#TAHOMA': 566,
    '#SAVANNA': 567,
    '#BANDITO': 568,
    '#KART': 571,
    '#MOWER': 572,
    '#DUNE': 573,
    '#SWEEPER': 574,
    '#BROADWAY': 575,
    '#TORNADO': 576,
    '#AT400': 577,
    '#DFT30': 578,
    '#HUNTLEY': 579,
    '#STAFFORD': 580,
    '#BF400': 581,
    '#NEWSVAN': 582,
    '#TUG': 583,
    '#EMPEROR': 585,
    '#WAYFARER': 586,
    '#EUROS': 587,
    '#HOTDOG': 588,
    '#CLUB': 589,
    '#ANDROM': 592,
    '#DODO': 593,
    '#RCCAM': 594,
    '#LAUNCH': 595,
    '#COPCARLA': 596,
    '#COPCARSF': 597,
    '#COPCARVG': 598,
    '#COPCARRU': 599,
    '#PICADOR': 600,
    '#SWATVAN': 601,
    '#ALPHA': 602,
    '#PHOENIX': 603,
    '#PHOENIXA': 603,
    '#BRASSKNUCKLE': 331,
    '#GOLFCLUB': 333,
    '#NITESTICK': 334,
    '#KNIFECUR': 335,
    '#BAT': 336,
    '#SHOVEL': 337,
    '#POOLCUE': 338,
    '#KATANA': 339,
    '#CHNSAW': 341,
    '#GRENADE': 342,
    '#TEARGAS': 343,
    '#MOLOTOV': 344,
    '#COLT45': 346,
    '#SILENCED': 347,
    '#DESERT_EAGLE': 348,
    '#CHROMEGUN': 349,
    '#SAWNOFF': 350,
    '#SHOTGSPA': 351,
    '#MICRO_UZI': 352,
    '#MP5LNG': 353,
    '#AK47': 355,
    '#M4': 356,
    '#CUNTGUN': 357,
    '#SNIPER': 358,
    '#ROCKETLA': 359,
    '#HEATSEEK': 360,
    '#FLAME': 361,
    '#MINIGUN': 362,
    '#SATCHEL': 363,
    '#BOMB': 364,
    '#SPRAYCAN': 365,
    '#FIREEX': 366,
    '#CAMERA': 367,
    '#NVGOGGLES': 368,
    '#IRGOGGLES': 369,
    '#JETPACK': 370,
    '#GUN_PARA': 371,
    '#TEC9': 372,
    '#BODYARMOUR': 373,
    '#MALE01': 7,
    '#BALLAS1': 102,
    '#BALLAS2': 103,
    '#BALLAS3': 104,
    '#FAM1': 105,
    '#FAM2': 106,
    '#FAM3': 107,
    '#LSV1': 108,
    '#LSV2': 109,
    '#LSV3': 110,
    '#LAPD1': 280,
    '#SFPD1': 281,
    '#LVPD1': 282,
    '#SWAT': 285,
    '#FBI': 286,
    '#ARMY': 287,
    '#SWEET': 270,
    '#RYDER': 271,
    '#SMOKE': 269,
    '#TRUTH': 1
};
const REVERSE_MODELS = Object.entries(MODEL_IDS).reduce((acc, [k, v])=>{
    if (!acc[v]) acc[v] = k;
    return acc;
}, {});
const OPCODES = [
    {
        id: 0x0000,
        hex: '0000',
        name: 'NOP',
        template: 'NOP',
        scmParams: []
    },
    {
        id: 0x0001,
        hex: '0001',
        name: 'wait',
        template: 'wait {ms} ms',
        scmParams: [
            {
                name: 'ms',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0002,
        hex: '0002',
        name: 'jump',
        template: 'jump {label}',
        scmParams: [
            {
                name: 'label',
                type: 'label'
            }
        ]
    },
    {
        id: 0x0004,
        hex: '0004',
        name: 'set_var_int',
        template: '{var} = {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0005,
        hex: '0005',
        name: 'set_var_float',
        template: '{var} = {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0006,
        hex: '0006',
        name: 'set_lvar_int',
        template: '{var} = {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0007,
        hex: '0007',
        name: 'set_lvar_float',
        template: '{var} = {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0008,
        hex: '0008',
        name: 'add_int_to_var',
        template: '{var} += {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0009,
        hex: '0009',
        name: 'add_float_to_var',
        template: '{var} += {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x000A,
        hex: '000A',
        name: 'add_int_to_lvar',
        template: '{var} += {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x000B,
        hex: '000B',
        name: 'add_float_to_lvar',
        template: '{var} += {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x000C,
        hex: '000C',
        name: 'sub_int_from_var',
        template: '{var} -= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x000D,
        hex: '000D',
        name: 'sub_float_from_var',
        template: '{var} -= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x000E,
        hex: '000E',
        name: 'sub_int_from_lvar',
        template: '{var} -= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x000F,
        hex: '000F',
        name: 'sub_float_from_lvar',
        template: '{var} -= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0010,
        hex: '0010',
        name: 'mult_var_by_int',
        template: '{var} *= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0011,
        hex: '0011',
        name: 'mult_var_by_float',
        template: '{var} *= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0012,
        hex: '0012',
        name: 'mult_lvar_by_int',
        template: '{var} *= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0013,
        hex: '0013',
        name: 'mult_lvar_by_float',
        template: '{var} *= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0014,
        hex: '0014',
        name: 'div_var_by_int',
        template: '{var} /= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0015,
        hex: '0015',
        name: 'div_var_by_float',
        template: '{var} /= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0016,
        hex: '0016',
        name: 'div_lvar_by_int',
        template: '{var} /= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0017,
        hex: '0017',
        name: 'div_lvar_by_float',
        template: '{var} /= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0018,
        hex: '0018',
        name: 'is_int_var_greater_than_number',
        template: '{var} > {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0019,
        hex: '0019',
        name: 'is_int_lvar_greater_than_number',
        template: '{var} > {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x001A,
        hex: '001A',
        name: 'is_number_greater_than_int_var',
        template: '{val} > {var}',
        scmParams: [
            {
                name: 'val',
                type: 'int'
            },
            {
                name: 'var',
                type: 'var'
            }
        ]
    },
    {
        id: 0x001B,
        hex: '001B',
        name: 'is_number_greater_than_int_lvar',
        template: '{val} > {var}',
        scmParams: [
            {
                name: 'val',
                type: 'int'
            },
            {
                name: 'var',
                type: 'var'
            }
        ]
    },
    {
        id: 0x001C,
        hex: '001C',
        name: 'is_int_var_greater_than_int_var',
        template: '{a} > {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x001D,
        hex: '001D',
        name: 'is_int_lvar_greater_than_int_lvar',
        template: '{a} > {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x001E,
        hex: '001E',
        name: 'is_int_var_greater_than_int_lvar',
        template: '{a} > {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x001F,
        hex: '001F',
        name: 'is_int_lvar_greater_than_int_var',
        template: '{a} > {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0020,
        hex: '0020',
        name: 'is_float_var_greater_than_number',
        template: '{var} > {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0021,
        hex: '0021',
        name: 'is_float_lvar_greater_than_number',
        template: '{var} > {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0024,
        hex: '0024',
        name: 'is_float_var_greater_than_float_var',
        template: '{a} > {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0025,
        hex: '0025',
        name: 'is_float_lvar_greater_than_float_lvar',
        template: '{a} > {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0028,
        hex: '0028',
        name: 'is_int_var_greater_or_equal_to_number',
        template: '{var} >= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0029,
        hex: '0029',
        name: 'is_int_lvar_greater_or_equal_to_number',
        template: '{var} >= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x002C,
        hex: '002C',
        name: 'is_int_var_greater_or_equal_to_int_var',
        template: '{a} >= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x002D,
        hex: '002D',
        name: 'is_int_lvar_greater_or_equal_to_int_lvar',
        template: '{a} >= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0030,
        hex: '0030',
        name: 'is_float_var_greater_or_equal_to_number',
        template: '{var} >= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0031,
        hex: '0031',
        name: 'is_float_lvar_greater_or_equal_to_number',
        template: '{var} >= {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0038,
        hex: '0038',
        name: 'is_int_var_equal_to_number',
        template: '{var} == {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0039,
        hex: '0039',
        name: 'is_int_lvar_equal_to_number',
        template: '{var} == {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'int'
            }
        ]
    },
    {
        id: 0x003A,
        hex: '003A',
        name: 'is_int_var_equal_to_int_var',
        template: '{a} == {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x003B,
        hex: '003B',
        name: 'is_int_lvar_equal_to_int_lvar',
        template: '{a} == {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0042,
        hex: '0042',
        name: 'is_float_var_equal_to_number',
        template: '{var} == {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0043,
        hex: '0043',
        name: 'is_float_lvar_equal_to_number',
        template: '{var} == {val}',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'val',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0044,
        hex: '0044',
        name: 'is_float_var_equal_to_float_var',
        template: '{a} == {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0045,
        hex: '0045',
        name: 'is_float_lvar_equal_to_float_lvar',
        template: '{a} == {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x004D,
        hex: '004D',
        name: 'jump_if_false',
        template: 'jump_if_false {label}',
        scmParams: [
            {
                name: 'label',
                type: 'label'
            }
        ]
    },
    {
        id: 0x004E,
        hex: '004E',
        name: 'terminate_this_script',
        template: 'terminate_this_script',
        scmParams: []
    },
    {
        id: 0x0050,
        hex: '0050',
        name: 'gosub',
        template: 'gosub {label}',
        scmParams: [
            {
                name: 'label',
                type: 'label'
            }
        ]
    },
    {
        id: 0x0051,
        hex: '0051',
        name: 'return',
        template: 'return',
        scmParams: []
    },
    {
        id: 0x0058,
        hex: '0058',
        name: 'add_var_int_to_var_int',
        template: '{a} += {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0059,
        hex: '0059',
        name: 'add_float_var_to_float_var',
        template: '{a} += {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x005A,
        hex: '005A',
        name: 'add_lvar_int_to_lvar_int',
        template: '{a} += {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x005B,
        hex: '005B',
        name: 'add_float_lvar_to_float_lvar',
        template: '{a} += {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x005C,
        hex: '005C',
        name: 'add_int_var_to_int_lvar',
        template: '{a} += {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x005D,
        hex: '005D',
        name: 'add_float_var_to_float_lvar',
        template: '{a} += {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x005E,
        hex: '005E',
        name: 'add_int_lvar_to_int_var',
        template: '{a} += {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x005F,
        hex: '005F',
        name: 'add_float_lvar_to_float_var',
        template: '{a} += {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0060,
        hex: '0060',
        name: 'sub_var_int_from_var_int',
        template: '{a} -= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0061,
        hex: '0061',
        name: 'sub_float_var_from_float_var',
        template: '{a} -= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0062,
        hex: '0062',
        name: 'sub_lvar_int_from_lvar_int',
        template: '{a} -= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0063,
        hex: '0063',
        name: 'sub_float_lvar_from_float_lvar',
        template: '{a} -= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0064,
        hex: '0064',
        name: 'sub_int_var_from_int_lvar',
        template: '{a} -= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0065,
        hex: '0065',
        name: 'sub_float_var_from_float_lvar',
        template: '{a} -= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0066,
        hex: '0066',
        name: 'sub_int_lvar_from_int_var',
        template: '{a} -= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0067,
        hex: '0067',
        name: 'sub_float_lvar_from_float_var',
        template: '{a} -= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0068,
        hex: '0068',
        name: 'mult_var_int_by_var_int',
        template: '{a} *= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0069,
        hex: '0069',
        name: 'mult_float_var_by_float_var',
        template: '{a} *= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x006A,
        hex: '006A',
        name: 'mult_lvar_int_by_lvar_int',
        template: '{a} *= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x006B,
        hex: '006B',
        name: 'mult_float_lvar_by_float_lvar',
        template: '{a} *= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x006C,
        hex: '006C',
        name: 'mult_int_var_by_int_lvar',
        template: '{a} *= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x006D,
        hex: '006D',
        name: 'mult_float_var_by_float_lvar',
        template: '{a} *= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x006E,
        hex: '006E',
        name: 'mult_int_lvar_by_int_var',
        template: '{a} *= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x006F,
        hex: '006F',
        name: 'mult_float_lvar_by_float_var',
        template: '{a} *= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0070,
        hex: '0070',
        name: 'div_var_int_by_var_int',
        template: '{a} /= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0071,
        hex: '0071',
        name: 'div_float_var_by_float_var',
        template: '{a} /= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0072,
        hex: '0072',
        name: 'div_lvar_int_by_lvar_int',
        template: '{a} /= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0073,
        hex: '0073',
        name: 'div_float_lvar_by_float_lvar',
        template: '{a} /= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0074,
        hex: '0074',
        name: 'div_int_var_by_int_lvar',
        template: '{a} /= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0075,
        hex: '0075',
        name: 'div_float_var_by_float_lvar',
        template: '{a} /= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0076,
        hex: '0076',
        name: 'div_int_lvar_by_int_var',
        template: '{a} /= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0077,
        hex: '0077',
        name: 'div_float_lvar_by_float_var',
        template: '{a} /= {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0084,
        hex: '0084',
        name: 'set_var_int_to_var_int',
        template: '{a} = {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0085,
        hex: '0085',
        name: 'set_lvar_int_to_lvar_int',
        template: '{a} = {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0086,
        hex: '0086',
        name: 'set_var_float_to_var_float',
        template: '{a} = {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0087,
        hex: '0087',
        name: 'set_lvar_float_to_lvar_float',
        template: '{a} = {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0088,
        hex: '0088',
        name: 'set_var_float_to_lvar_float',
        template: '{a} = {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0089,
        hex: '0089',
        name: 'set_lvar_float_to_var_float',
        template: '{a} = {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x008A,
        hex: '008A',
        name: 'set_var_int_to_lvar_int',
        template: '{a} = {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x008B,
        hex: '008B',
        name: 'set_lvar_int_to_var_int',
        template: '{a} = {b}',
        scmParams: [
            {
                name: 'a',
                type: 'var'
            },
            {
                name: 'b',
                type: 'var'
            }
        ]
    },
    {
        id: 0x009A,
        hex: '009A',
        name: 'create_actor',
        template: '{out} = create_actor_pedtype {pedtype} model {model} at {x} {y} {z}',
        scmParams: [
            {
                name: 'pedtype',
                type: 'int'
            },
            {
                name: 'model',
                type: 'model'
            },
            {
                name: 'x',
                type: 'float'
            },
            {
                name: 'y',
                type: 'float'
            },
            {
                name: 'z',
                type: 'float'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x009B,
        hex: '009B',
        name: 'destroy_actor',
        template: 'destroy_actor {actor}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            }
        ]
    },
    {
        id: 0x00A0,
        hex: '00A0',
        name: 'store_actor_position',
        template: 'store_actor {actor} position_to {x} {y} {z}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'x',
                type: 'var'
            },
            {
                name: 'y',
                type: 'var'
            },
            {
                name: 'z',
                type: 'var'
            }
        ]
    },
    {
        id: 0x00A1,
        hex: '00A1',
        name: 'put_actor',
        template: 'put_actor {actor} at {x} {y} {z}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'x',
                type: 'float'
            },
            {
                name: 'y',
                type: 'float'
            },
            {
                name: 'z',
                type: 'float'
            }
        ]
    },
    {
        id: 0x00A5,
        hex: '00A5',
        name: 'create_car',
        template: '{out} = create_car {model} at {x} {y} {z}',
        scmParams: [
            {
                name: 'model',
                type: 'model'
            },
            {
                name: 'x',
                type: 'float'
            },
            {
                name: 'y',
                type: 'float'
            },
            {
                name: 'z',
                type: 'float'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x00A6,
        hex: '00A6',
        name: 'destroy_car',
        template: 'destroy_car {car}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            }
        ]
    },
    {
        id: 0x00A7,
        hex: '00A7',
        name: 'car_drive_to',
        template: 'car {car} drive_to {x} {y} {z}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'x',
                type: 'float'
            },
            {
                name: 'y',
                type: 'float'
            },
            {
                name: 'z',
                type: 'float'
            }
        ]
    },
    {
        id: 0x00AD,
        hex: '00AD',
        name: 'set_car_max_speed',
        template: 'set_car {car} max_speed_to {speed}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'speed',
                type: 'float'
            }
        ]
    },
    {
        id: 0x00C0,
        hex: '00C0',
        name: 'set_time_of_day',
        template: 'set_time_of_day {hour} {min}',
        scmParams: [
            {
                name: 'hour',
                type: 'int'
            },
            {
                name: 'min',
                type: 'int'
            }
        ]
    },
    {
        id: 0x00D6,
        hex: '00D6',
        name: 'if',
        template: 'if {mode}',
        scmParams: [
            {
                name: 'mode',
                type: 'int'
            }
        ]
    },
    {
        id: 0x00DF,
        hex: '00DF',
        name: 'actor_driving',
        template: 'actor {actor} driving',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0109,
        hex: '0109',
        name: 'add_money',
        template: 'player {player} money += {amount}',
        scmParams: [
            {
                name: 'player',
                type: 'var'
            },
            {
                name: 'amount',
                type: 'int'
            }
        ]
    },
    {
        id: 0x010A,
        hex: '010A',
        name: 'player_money_greater',
        template: 'player {player} money > {amount}',
        scmParams: [
            {
                name: 'player',
                type: 'var'
            },
            {
                name: 'amount',
                type: 'int'
            }
        ]
    },
    {
        id: 0x010D,
        hex: '010D',
        name: 'set_wanted_level',
        template: 'set_player {player} wanted_level_to {stars}',
        scmParams: [
            {
                name: 'player',
                type: 'var'
            },
            {
                name: 'stars',
                type: 'int'
            }
        ]
    },
    {
        id: 0x010E,
        hex: '010E',
        name: 'set_min_wanted_level',
        template: 'set_player {player} min_wanted_level_to {stars}',
        scmParams: [
            {
                name: 'player',
                type: 'var'
            },
            {
                name: 'stars',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0111,
        hex: '0111',
        name: 'set_wasted_busted_check',
        template: 'set_wasted_busted_check {flag}',
        scmParams: [
            {
                name: 'flag',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0119,
        hex: '0119',
        name: 'car_wrecked',
        template: 'car {car} wrecked',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            }
        ]
    },
    {
        id: 0x015D,
        hex: '015D',
        name: 'set_gamespeed',
        template: 'set_gamespeed {speed}',
        scmParams: [
            {
                name: 'speed',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0168,
        hex: '0168',
        name: 'show_on_radar',
        template: 'set_radar_blip {blip} size {size}',
        scmParams: [
            {
                name: 'blip',
                type: 'var'
            },
            {
                name: 'size',
                type: 'int'
            }
        ]
    },
    {
        id: 0x016A,
        hex: '016A',
        name: 'fade',
        template: 'fade {flag} time {ms}',
        scmParams: [
            {
                name: 'ms',
                type: 'int'
            },
            {
                name: 'flag',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0172,
        hex: '0172',
        name: 'get_actor_z_angle',
        template: '{out} = actor {actor} z_angle',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0173,
        hex: '0173',
        name: 'set_actor_z_angle',
        template: 'set_actor {actor} z_angle_to {angle}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'angle',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0174,
        hex: '0174',
        name: 'get_car_z_angle',
        template: '{out} = car {car} z_angle',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0175,
        hex: '0175',
        name: 'set_car_z_angle',
        template: 'set_car {car} z_angle_to {angle}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'angle',
                type: 'float'
            }
        ]
    },
    {
        id: 0x018C,
        hex: '018C',
        name: 'play_sound',
        template: 'play_sound {sound} at {x} {y} {z}',
        scmParams: [
            {
                name: 'x',
                type: 'float'
            },
            {
                name: 'y',
                type: 'float'
            },
            {
                name: 'z',
                type: 'float'
            },
            {
                name: 'sound',
                type: 'int'
            }
        ]
    },
    {
        id: 0x01B2,
        hex: '01B2',
        name: 'give_actor_weapon',
        template: 'give_actor {actor} weapon {weapon} ammo {ammo}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'weapon',
                type: 'int'
            },
            {
                name: 'ammo',
                type: 'int'
            }
        ]
    },
    {
        id: 0x01B4,
        hex: '01B4',
        name: 'set_player_can_move',
        template: 'set_player {player} can_move {flag}',
        scmParams: [
            {
                name: 'player',
                type: 'var'
            },
            {
                name: 'flag',
                type: 'int'
            }
        ]
    },
    {
        id: 0x01B5,
        hex: '01B5',
        name: 'force_weather',
        template: 'force_weather {weather}',
        scmParams: [
            {
                name: 'weather',
                type: 'int'
            }
        ]
    },
    {
        id: 0x01B6,
        hex: '01B6',
        name: 'force_weather_now',
        template: 'force_weather_now {weather}',
        scmParams: [
            {
                name: 'weather',
                type: 'int'
            }
        ]
    },
    {
        id: 0x01C0,
        hex: '01C0',
        name: 'store_wanted_level',
        template: '{out} = player {player} wanted_level',
        scmParams: [
            {
                name: 'player',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x01C2,
        hex: '01C2',
        name: 'remove_references_to_actor',
        template: 'remove_references_to_actor {actor}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            }
        ]
    },
    {
        id: 0x01C3,
        hex: '01C3',
        name: 'remove_references_to_car',
        template: 'remove_references_to_car {car}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0208,
        hex: '0208',
        name: 'generate_random_float_in_range',
        template: '{out} = random_float_in_ranges {min} to {max}',
        scmParams: [
            {
                name: 'min',
                type: 'float'
            },
            {
                name: 'max',
                type: 'float'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0209,
        hex: '0209',
        name: 'generate_random_int_in_range',
        template: '{out} = random_int_in_ranges {min} to {max}',
        scmParams: [
            {
                name: 'min',
                type: 'int'
            },
            {
                name: 'max',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0223,
        hex: '0223',
        name: 'set_actor_health',
        template: 'set_actor {actor} health_to {hp}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'hp',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0224,
        hex: '0224',
        name: 'set_car_health',
        template: 'set_car {car} health_to {hp}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'hp',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0226,
        hex: '0226',
        name: 'get_actor_health',
        template: '{out} = actor {actor} health',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0227,
        hex: '0227',
        name: 'get_car_health',
        template: '{out} = car {car} health',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0247,
        hex: '0247',
        name: 'load_model',
        template: 'load_model {model}',
        scmParams: [
            {
                name: 'model',
                type: 'model'
            }
        ]
    },
    {
        id: 0x0248,
        hex: '0248',
        name: 'model_available',
        template: 'model {model} available',
        scmParams: [
            {
                name: 'model',
                type: 'model'
            }
        ]
    },
    {
        id: 0x0249,
        hex: '0249',
        name: 'release_model',
        template: 'release_model {model}',
        scmParams: [
            {
                name: 'model',
                type: 'model'
            }
        ]
    },
    {
        id: 0x0256,
        hex: '0256',
        name: 'player_defined',
        template: 'player {player} defined',
        scmParams: [
            {
                name: 'player',
                type: 'var'
            }
        ]
    },
    {
        id: 0x02AB,
        hex: '02AB',
        name: 'set_actor_immunities',
        template: 'set_actor {actor} immunities BP {bp} FP {fp} EP {ep} CP {cp} MP {mp}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'bp',
                type: 'int'
            },
            {
                name: 'fp',
                type: 'int'
            },
            {
                name: 'ep',
                type: 'int'
            },
            {
                name: 'cp',
                type: 'int'
            },
            {
                name: 'mp',
                type: 'int'
            }
        ]
    },
    {
        id: 0x02AC,
        hex: '02AC',
        name: 'set_car_immunities',
        template: 'set_car {car} immunities BP {bp} FP {fp} EP {ep} CP {cp} MP {mp}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'bp',
                type: 'int'
            },
            {
                name: 'fp',
                type: 'int'
            },
            {
                name: 'ep',
                type: 'int'
            },
            {
                name: 'cp',
                type: 'int'
            },
            {
                name: 'mp',
                type: 'int'
            }
        ]
    },
    {
        id: 0x02CE,
        hex: '02CE',
        name: 'get_ground_z_for_3d_coord',
        template: '{out} = ground_z_at {x} {y} {z}',
        scmParams: [
            {
                name: 'x',
                type: 'float'
            },
            {
                name: 'y',
                type: 'float'
            },
            {
                name: 'z',
                type: 'float'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x02E3,
        hex: '02E3',
        name: 'get_car_speed',
        template: '{out} = car {car} speed',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x035F,
        hex: '035F',
        name: 'add_armour_to_actor',
        template: 'actor {actor} armour += {amount}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'amount',
                type: 'int'
            }
        ]
    },
    {
        id: 0x036A,
        hex: '036A',
        name: 'put_actor_in_car',
        template: 'put_actor {actor} in_car {car}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'car',
                type: 'var'
            }
        ]
    },
    {
        id: 0x038B,
        hex: '038B',
        name: 'load_requested_models',
        template: 'load_requested_models',
        scmParams: []
    },
    {
        id: 0x03A4,
        hex: '03A4',
        name: 'thread',
        template: 'thread {name}',
        scmParams: [
            {
                name: 'name',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x03AB,
        hex: '03AB',
        name: 'set_car_strong',
        template: 'set_car {car} strong {flag}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'flag',
                type: 'int'
            }
        ]
    },
    {
        id: 0x03C0,
        hex: '03C0',
        name: 'store_car_char_is_in_no_save',
        template: '{out} = actor {actor} car',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x03E5,
        hex: '03E5',
        name: 'show_text_box',
        template: 'show_text_box {gxt}',
        scmParams: [
            {
                name: 'gxt',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x03F0,
        hex: '03F0',
        name: 'enable_text_draw',
        template: 'enable_text_draw {flag}',
        scmParams: [
            {
                name: 'flag',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0485,
        hex: '0485',
        name: 'return_true',
        template: 'return_true',
        scmParams: []
    },
    {
        id: 0x04BA,
        hex: '04BA',
        name: 'set_car_forward_speed',
        template: 'set_car {car} forward_speed {speed}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'speed',
                type: 'float'
            }
        ]
    },
    {
        id: 0x04C4,
        hex: '04C4',
        name: 'store_coords_from_actor_with_offset',
        template: 'store_coords_to {x} {y} {z} from_actor {actor} with_offset {ox} {oy} {oz}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'ox',
                type: 'float'
            },
            {
                name: 'oy',
                type: 'float'
            },
            {
                name: 'oz',
                type: 'float'
            },
            {
                name: 'x',
                type: 'var'
            },
            {
                name: 'y',
                type: 'var'
            },
            {
                name: 'z',
                type: 'var'
            }
        ]
    },
    {
        id: 0x04D7,
        hex: '04D7',
        name: 'freeze_actor',
        template: 'freeze_actor {actor} position {flag}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'flag',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0519,
        hex: '0519',
        name: 'freeze_car',
        template: 'freeze_car {car} position {flag}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'flag',
                type: 'int'
            }
        ]
    },
    {
        id: 0x056D,
        hex: '056D',
        name: 'actor_defined',
        template: 'actor {actor} defined',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            }
        ]
    },
    {
        id: 0x056E,
        hex: '056E',
        name: 'car_defined',
        template: 'car {car} defined',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            }
        ]
    },
    {
        id: 0x04ED,
        hex: '04ED',
        name: 'request_animation',
        template: 'request_animation {ifp}',
        scmParams: [
            {
                name: 'ifp',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x04EE,
        hex: '04EE',
        name: 'has_animation_loaded',
        template: 'has_animation_loaded {ifp}',
        scmParams: [
            {
                name: 'ifp',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x04EF,
        hex: '04EF',
        name: 'remove_animation',
        template: 'remove_animation {ifp}',
        scmParams: [
            {
                name: 'ifp',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x059A,
        hex: '059A',
        name: 'return_false',
        template: 'return_false',
        scmParams: []
    },
    {
        id: 0x05A9,
        hex: '05A9',
        name: 'set_var_text_label',
        template: '{dest} = {src}',
        scmParams: [
            {
                name: 'dest',
                type: 'var'
            },
            {
                name: 'src',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x05AA,
        hex: '05AA',
        name: 'set_lvar_text_label',
        template: '{dest} = {src}',
        scmParams: [
            {
                name: 'dest',
                type: 'var'
            },
            {
                name: 'src',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x0605,
        hex: '0605',
        name: 'task_play_anim',
        template: 'task_play_anim {actor} {anim} {ifp} framedelta {fd} loop {lp} lockX {lx} lockY {ly} lockF {lf} time {ms}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'anim',
                type: 'shortstr'
            },
            {
                name: 'ifp',
                type: 'shortstr'
            },
            {
                name: 'fd',
                type: 'float'
            },
            {
                name: 'lp',
                type: 'int'
            },
            {
                name: 'lx',
                type: 'int'
            },
            {
                name: 'ly',
                type: 'int'
            },
            {
                name: 'lf',
                type: 'int'
            },
            {
                name: 'ms',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0611,
        hex: '0611',
        name: 'is_char_playing_anim',
        template: 'is_char_playing_anim {actor} {anim}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'anim',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x0612,
        hex: '0612',
        name: 'set_char_anim_playing_flag',
        template: 'set_char_anim_playing_flag {actor} {anim} {flag}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'anim',
                type: 'shortstr'
            },
            {
                name: 'flag',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0613,
        hex: '0613',
        name: 'get_char_anim_current_time',
        template: '{out} = get_char_anim_current_time {actor} {anim}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'anim',
                type: 'shortstr'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0614,
        hex: '0614',
        name: 'set_char_anim_current_time',
        template: 'set_char_anim_current_time {actor} {anim} {time}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'anim',
                type: 'shortstr'
            },
            {
                name: 'time',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0615,
        hex: '0615',
        name: 'open_sequence_task',
        template: '{out} = open_sequence_task',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0616,
        hex: '0616',
        name: 'close_sequence_task',
        template: 'close_sequence_task {seq}',
        scmParams: [
            {
                name: 'seq',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0618,
        hex: '0618',
        name: 'perform_sequence_task',
        template: 'perform_sequence_task {actor} {seq}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'seq',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0687,
        hex: '0687',
        name: 'clear_actor_tasks',
        template: 'clear_actor {actor} tasks',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            }
        ]
    },
    {
        id: 0x06D1,
        hex: '06D1',
        name: 'set_var_text_label16',
        template: '{dest} = {src}',
        scmParams: [
            {
                name: 'dest',
                type: 'var'
            },
            {
                name: 'src',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x06D2,
        hex: '06D2',
        name: 'set_lvar_text_label16',
        template: '{dest} = {src}',
        scmParams: [
            {
                name: 'dest',
                type: 'var'
            },
            {
                name: 'src',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x0792,
        hex: '0792',
        name: 'clear_char_tasks_immediately',
        template: 'clear_char_tasks_immediately {actor}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0812,
        hex: '0812',
        name: 'perform_animation',
        template: 'AS_actor {actor} perform_animation {anim} IFP {ifp} framedelta {fd} loop {lp} lockX {lx} lockY {ly} lockF {lf} time {ms}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'anim',
                type: 'shortstr'
            },
            {
                name: 'ifp',
                type: 'shortstr'
            },
            {
                name: 'fd',
                type: 'float'
            },
            {
                name: 'lp',
                type: 'int'
            },
            {
                name: 'lx',
                type: 'int'
            },
            {
                name: 'ly',
                type: 'int'
            },
            {
                name: 'lf',
                type: 'int'
            },
            {
                name: 'ms',
                type: 'int'
            }
        ]
    },
    {
        id: 0x088A,
        hex: '088A',
        name: 'task_play_anim_with_flags',
        template: 'task_play_anim_with_flags {actor} {anim} {ifp} framedelta {fd} loop {lp} lockX {lx} lockY {ly} lockF {lf} time {ms} disable_force {df} disable_lock_z {dz}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'anim',
                type: 'shortstr'
            },
            {
                name: 'ifp',
                type: 'shortstr'
            },
            {
                name: 'fd',
                type: 'float'
            },
            {
                name: 'lp',
                type: 'int'
            },
            {
                name: 'lx',
                type: 'int'
            },
            {
                name: 'ly',
                type: 'int'
            },
            {
                name: 'lf',
                type: 'int'
            },
            {
                name: 'ms',
                type: 'int'
            },
            {
                name: 'df',
                type: 'int'
            },
            {
                name: 'dz',
                type: 'int'
            }
        ]
    },
    {
        id: 0x09E9,
        hex: '09E9',
        name: 'give_car_nitro',
        template: 'give_car {car} nitro {count}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            },
            {
                name: 'count',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0A30,
        hex: '0A30',
        name: 'repair_car',
        template: 'repair_car {car}',
        scmParams: [
            {
                name: 'car',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0A51,
        hex: '0A51',
        name: 'is_widget_pressed',
        template: 'is_widget_pressed {id}',
        scmParams: [
            {
                name: 'id',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0A52,
        hex: '0A52',
        name: 'is_widget_released',
        template: 'is_widget_released {id}',
        scmParams: [
            {
                name: 'id',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0078,
        hex: '0078',
        name: 'add_timed_val_to_float_var',
        template: '{v} +=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0079,
        hex: '0079',
        name: 'add_timed_val_to_float_lvar',
        template: '{v} +=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'float'
            }
        ]
    },
    {
        id: 0x007A,
        hex: '007A',
        name: 'add_timed_float_var_to_float_var',
        template: '{v} +=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'var'
            }
        ]
    },
    {
        id: 0x007B,
        hex: '007B',
        name: 'add_timed_float_lvar_to_float_lvar',
        template: '{v} +=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'var'
            }
        ]
    },
    {
        id: 0x007C,
        hex: '007C',
        name: 'add_timed_float_var_to_float_lvar',
        template: '{v} +=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'var'
            }
        ]
    },
    {
        id: 0x007D,
        hex: '007D',
        name: 'add_timed_float_lvar_to_float_var',
        template: '{v} +=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'var'
            }
        ]
    },
    {
        id: 0x007E,
        hex: '007E',
        name: 'sub_timed_val_from_float_var',
        template: '{v} -=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'float'
            }
        ]
    },
    {
        id: 0x007F,
        hex: '007F',
        name: 'sub_timed_val_from_float_lvar',
        template: '{v} -=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'float'
            }
        ]
    },
    {
        id: 0x0080,
        hex: '0080',
        name: 'sub_timed_float_var_from_float_var',
        template: '{v} -=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0081,
        hex: '0081',
        name: 'sub_timed_float_lvar_from_float_lvar',
        template: '{v} -=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0082,
        hex: '0082',
        name: 'sub_timed_float_var_from_float_lvar',
        template: '{v} -=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0083,
        hex: '0083',
        name: 'sub_timed_float_lvar_from_float_var',
        template: '{v} -=@ {d}',
        scmParams: [
            {
                name: 'v',
                type: 'var'
            },
            {
                name: 'd',
                type: 'var'
            }
        ]
    },
    {
        id: 0x008C,
        hex: '008C',
        name: 'cset_var_int_to_var_float',
        template: '{out} =# {val}',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            },
            {
                name: 'val',
                type: 'var'
            }
        ]
    },
    {
        id: 0x008D,
        hex: '008D',
        name: 'cset_var_float_to_var_int',
        template: '{out} =# {val}',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            },
            {
                name: 'val',
                type: 'var'
            }
        ]
    },
    {
        id: 0x008E,
        hex: '008E',
        name: 'cset_lvar_int_to_var_float',
        template: '{out} =# {val}',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            },
            {
                name: 'val',
                type: 'var'
            }
        ]
    },
    {
        id: 0x008F,
        hex: '008F',
        name: 'cset_lvar_float_to_var_int',
        template: '{out} =# {val}',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            },
            {
                name: 'val',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0090,
        hex: '0090',
        name: 'cset_var_int_to_lvar_float',
        template: '{out} =# {val}',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            },
            {
                name: 'val',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0091,
        hex: '0091',
        name: 'cset_var_float_to_lvar_int',
        template: '{out} =# {val}',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            },
            {
                name: 'val',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0092,
        hex: '0092',
        name: 'cset_lvar_int_to_lvar_float',
        template: '{out} =# {val}',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            },
            {
                name: 'val',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0093,
        hex: '0093',
        name: 'cset_lvar_float_to_lvar_int',
        template: '{out} =# {val}',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            },
            {
                name: 'val',
                type: 'var'
            }
        ]
    },
    {
        id: 0x00BE,
        hex: '00BE',
        name: 'text_clear_all',
        template: 'text_clear_all',
        scmParams: []
    },
    {
        id: 0x00E1,
        hex: '00E1',
        name: 'is_button_pressed',
        template: 'is_button_pressed {pad} {btn}',
        scmParams: [
            {
                name: 'pad',
                type: 'int'
            },
            {
                name: 'btn',
                type: 'int'
            }
        ]
    },
    {
        id: 0x01B9,
        hex: '01B9',
        name: 'set_actor_armed_weapon',
        template: 'set_actor {actor} armed_weapon_to {weapon}',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            },
            {
                name: 'weapon',
                type: 'int'
            }
        ]
    },
    {
        id: 0x02E0,
        hex: '02E0',
        name: 'actor_firing_weapon',
        template: 'actor {actor} firing_weapon',
        scmParams: [
            {
                name: 'actor',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0395,
        hex: '0395',
        name: 'clear_area',
        template: 'clear_area {x} {y} {z} radius {r} clear_particles {p}',
        scmParams: [
            {
                name: 'x',
                type: 'float'
            },
            {
                name: 'y',
                type: 'float'
            },
            {
                name: 'z',
                type: 'float'
            },
            {
                name: 'r',
                type: 'float'
            },
            {
                name: 'p',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0A8C,
        hex: '0A8C',
        name: 'load_all_streaming_models',
        template: 'load_all_streaming_models',
        scmParams: []
    },
    {
        id: 0x0A8D,
        hex: '0A8D',
        name: 'is_hid_released',
        template: 'is_hid_released {hid}',
        scmParams: [
            {
                name: 'hid',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0A8E,
        hex: '0A8E',
        name: 'unlock_achievement',
        template: 'unlock_achievement {id}',
        scmParams: [
            {
                name: 'id',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0A8F,
        hex: '0A8F',
        name: 'release_weapon_lock',
        template: 'release_weapon_lock',
        scmParams: []
    },
    {
        id: 0x0A90,
        hex: '0A90',
        name: 'is_hid_pressed',
        template: 'is_hid_pressed {hid}',
        scmParams: [
            {
                name: 'hid',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0A91,
        hex: '0A91',
        name: 'int_div',
        template: '{out} = {a} / {b}',
        scmParams: [
            {
                name: 'a',
                type: 'int'
            },
            {
                name: 'b',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0A92,
        hex: '0A92',
        name: 'create_custom_thread',
        template: 'create_custom_thread {file}',
        scmParams: [
            {
                name: 'file',
                type: 'str'
            }
        ],
        vararg: true
    },
    {
        id: 0x0A93,
        hex: '0A93',
        name: 'end_custom_thread',
        template: 'end_custom_thread',
        scmParams: []
    },
    {
        id: 0x0A9A,
        hex: '0A9A',
        name: 'open_file',
        template: '{out} = open_file {path} mode {mode}',
        scmParams: [
            {
                name: 'path',
                type: 'str'
            },
            {
                name: 'mode',
                type: 'str'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0A9B,
        hex: '0A9B',
        name: 'close_file',
        template: 'close_file {file}',
        scmParams: [
            {
                name: 'file',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0A9C,
        hex: '0A9C',
        name: 'get_file_size',
        template: '{out} = get_file_size {file}',
        scmParams: [
            {
                name: 'file',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0A9D,
        hex: '0A9D',
        name: 'read_from_file',
        template: 'read_from_file {file} size {size} store_to {out}',
        scmParams: [
            {
                name: 'file',
                type: 'var'
            },
            {
                name: 'size',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0A9E,
        hex: '0A9E',
        name: 'write_to_file',
        template: 'write_to_file {file} size {size} from {val}',
        scmParams: [
            {
                name: 'file',
                type: 'var'
            },
            {
                name: 'size',
                type: 'int'
            },
            {
                name: 'val',
                type: 'any'
            }
        ]
    },
    {
        id: 0x0AA2,
        hex: '0AA2',
        name: 'load_dynamic_library',
        template: '{out} = load_dynamic_library {path}',
        scmParams: [
            {
                name: 'path',
                type: 'str'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AA3,
        hex: '0AA3',
        name: 'free_dynamic_library',
        template: 'free_dynamic_library {lib}',
        scmParams: [
            {
                name: 'lib',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AA4,
        hex: '0AA4',
        name: 'get_dynamic_library_procedure',
        template: '{out} = get_dynamic_library_procedure {proc} library {lib}',
        scmParams: [
            {
                name: 'proc',
                type: 'str'
            },
            {
                name: 'lib',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AA5,
        hex: '0AA5',
        name: 'call_function',
        template: 'call_function {addr} num_params {n} pop {pop}',
        scmParams: [
            {
                name: 'addr',
                type: 'int'
            },
            {
                name: 'n',
                type: 'int'
            },
            {
                name: 'pop',
                type: 'int'
            }
        ],
        vararg: true
    },
    {
        id: 0x0AAB,
        hex: '0AAB',
        name: 'does_file_exist',
        template: 'file_exists {path}',
        scmParams: [
            {
                name: 'path',
                type: 'str'
            }
        ]
    },
    {
        id: 0x0AB0,
        hex: '0AB0',
        name: 'key_pressed',
        template: 'key_pressed {vk}',
        scmParams: [
            {
                name: 'vk',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0AB1,
        hex: '0AB1',
        name: 'cleo_call',
        template: 'cleo_call {label} {n}',
        scmParams: [
            {
                name: 'label',
                type: 'label'
            },
            {
                name: 'n',
                type: 'int'
            }
        ],
        vararg: true
    },
    {
        id: 0x0AB2,
        hex: '0AB2',
        name: 'cleo_return',
        template: 'cleo_return {n}',
        scmParams: [
            {
                name: 'n',
                type: 'int'
            }
        ],
        vararg: true
    },
    {
        id: 0x0AB3,
        hex: '0AB3',
        name: 'cleo_shared_var_set',
        template: 'cleo_shared_var {idx} = {val}',
        scmParams: [
            {
                name: 'idx',
                type: 'int'
            },
            {
                name: 'val',
                type: 'any'
            }
        ]
    },
    {
        id: 0x0AB4,
        hex: '0AB4',
        name: 'cleo_shared_var_get',
        template: '{out} = cleo_shared_var {idx}',
        scmParams: [
            {
                name: 'idx',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AC6,
        hex: '0AC6',
        name: 'get_label_pointer',
        template: '{out} = label {label} offset',
        scmParams: [
            {
                name: 'label',
                type: 'label'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AC7,
        hex: '0AC7',
        name: 'get_var_pointer',
        template: '{out} = var {var} offset',
        scmParams: [
            {
                name: 'var',
                type: 'var'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AC8,
        hex: '0AC8',
        name: 'allocate_memory',
        template: '{out} = allocate_memory size {size}',
        scmParams: [
            {
                name: 'size',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AC9,
        hex: '0AC9',
        name: 'free_memory',
        template: 'free_memory {ptr}',
        scmParams: [
            {
                name: 'ptr',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0ACD,
        hex: '0ACD',
        name: 'show_text_highpriority',
        template: 'show_text_highpriority {text} time {ms}',
        scmParams: [
            {
                name: 'text',
                type: 'str'
            },
            {
                name: 'ms',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0ACE,
        hex: '0ACE',
        name: 'show_formatted_text_box',
        template: 'show_formatted_text_box {text}',
        scmParams: [
            {
                name: 'text',
                type: 'str'
            }
        ],
        vararg: true
    },
    {
        id: 0x0ACF,
        hex: '0ACF',
        name: 'show_formatted_styled_text',
        template: 'show_formatted_styled_text {text} time {ms} style {style}',
        scmParams: [
            {
                name: 'text',
                type: 'str'
            },
            {
                name: 'ms',
                type: 'int'
            },
            {
                name: 'style',
                type: 'int'
            }
        ],
        vararg: true
    },
    {
        id: 0x0AD0,
        hex: '0AD0',
        name: 'show_formatted_text_lowpriority',
        template: 'show_formatted_text_lowpriority {text} time {ms}',
        scmParams: [
            {
                name: 'text',
                type: 'str'
            },
            {
                name: 'ms',
                type: 'int'
            }
        ],
        vararg: true
    },
    {
        id: 0x0AD1,
        hex: '0AD1',
        name: 'show_formatted_text_highpriority',
        template: 'show_formatted_text_highpriority {text} time {ms}',
        scmParams: [
            {
                name: 'text',
                type: 'str'
            },
            {
                name: 'ms',
                type: 'int'
            }
        ],
        vararg: true
    },
    {
        id: 0x0AD3,
        hex: '0AD3',
        name: 'string_format',
        template: 'string_format {out} format {fmt}',
        scmParams: [
            {
                name: 'out',
                type: 'var'
            },
            {
                name: 'fmt',
                type: 'str'
            }
        ],
        vararg: true
    },
    {
        id: 0x0AD4,
        hex: '0AD4',
        name: 'scan_string',
        template: '{out} = scan_string {str} format {fmt}',
        scmParams: [
            {
                name: 'str',
                type: 'str'
            },
            {
                name: 'fmt',
                type: 'str'
            },
            {
                name: 'out',
                type: 'var'
            }
        ],
        vararg: true
    },
    {
        id: 0x0ADC,
        hex: '0ADC',
        name: 'test_cheat',
        template: 'test_cheat {cheat}',
        scmParams: [
            {
                name: 'cheat',
                type: 'str'
            }
        ]
    },
    {
        id: 0x0AF0,
        hex: '0AF0',
        name: 'read_int_from_ini_file',
        template: '{out} = read_int_from_ini_file {file} section {sec} key {key}',
        scmParams: [
            {
                name: 'file',
                type: 'str'
            },
            {
                name: 'sec',
                type: 'str'
            },
            {
                name: 'key',
                type: 'str'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AF1,
        hex: '0AF1',
        name: 'write_int_to_ini_file',
        template: 'write_int {val} to_ini_file {file} section {sec} key {key}',
        scmParams: [
            {
                name: 'val',
                type: 'int'
            },
            {
                name: 'file',
                type: 'str'
            },
            {
                name: 'sec',
                type: 'str'
            },
            {
                name: 'key',
                type: 'str'
            }
        ]
    },
    {
        id: 0x0AF2,
        hex: '0AF2',
        name: 'read_float_from_ini_file',
        template: '{out} = read_float_from_ini_file {file} section {sec} key {key}',
        scmParams: [
            {
                name: 'file',
                type: 'str'
            },
            {
                name: 'sec',
                type: 'str'
            },
            {
                name: 'key',
                type: 'str'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AF3,
        hex: '0AF3',
        name: 'write_float_to_ini_file',
        template: 'write_float {val} to_ini_file {file} section {sec} key {key}',
        scmParams: [
            {
                name: 'val',
                type: 'float'
            },
            {
                name: 'file',
                type: 'str'
            },
            {
                name: 'sec',
                type: 'str'
            },
            {
                name: 'key',
                type: 'str'
            }
        ]
    },
    {
        id: 0x0AF4,
        hex: '0AF4',
        name: 'read_string_from_ini_file',
        template: '{out} = read_string_from_ini_file {file} section {sec} key {key}',
        scmParams: [
            {
                name: 'file',
                type: 'str'
            },
            {
                name: 'sec',
                type: 'str'
            },
            {
                name: 'key',
                type: 'str'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0AF5,
        hex: '0AF5',
        name: 'write_string_to_ini_file',
        template: 'write_string {val} to_ini_file {file} section {sec} key {key}',
        scmParams: [
            {
                name: 'val',
                type: 'str'
            },
            {
                name: 'file',
                type: 'str'
            },
            {
                name: 'sec',
                type: 'str'
            },
            {
                name: 'key',
                type: 'str'
            }
        ]
    },
    {
        id: 0x0B10,
        hex: '0B10',
        name: 'bit_and',
        template: '{out} = {a} AND {b}',
        scmParams: [
            {
                name: 'a',
                type: 'int'
            },
            {
                name: 'b',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0B11,
        hex: '0B11',
        name: 'bit_or',
        template: '{out} = {a} OR {b}',
        scmParams: [
            {
                name: 'a',
                type: 'int'
            },
            {
                name: 'b',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0B12,
        hex: '0B12',
        name: 'bit_xor',
        template: '{out} = {a} XOR {b}',
        scmParams: [
            {
                name: 'a',
                type: 'int'
            },
            {
                name: 'b',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0B13,
        hex: '0B13',
        name: 'bit_not',
        template: '{out} = ~{a}',
        scmParams: [
            {
                name: 'a',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0B14,
        hex: '0B14',
        name: 'mod',
        template: '{out} = {a} MOD {b}',
        scmParams: [
            {
                name: 'a',
                type: 'int'
            },
            {
                name: 'b',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0B15,
        hex: '0B15',
        name: 'bit_shr',
        template: '{out} = {a} SHR {b}',
        scmParams: [
            {
                name: 'a',
                type: 'int'
            },
            {
                name: 'b',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0B16,
        hex: '0B16',
        name: 'bit_shl',
        template: '{out} = {a} SHL {b}',
        scmParams: [
            {
                name: 'a',
                type: 'int'
            },
            {
                name: 'b',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x05AD,
        hex: '05AD',
        name: 'is_var_text_label_equal_to_text_label',
        template: '{s1} == {s2}',
        scmParams: [
            {
                name: 's1',
                type: 'var'
            },
            {
                name: 's2',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x05AE,
        hex: '05AE',
        name: 'is_lvar_text_label_equal_to_text_label',
        template: '{s1} == {s2}',
        scmParams: [
            {
                name: 's1',
                type: 'var'
            },
            {
                name: 's2',
                type: 'shortstr'
            }
        ]
    },
    {
        id: 0x08F9,
        hex: '08F9',
        name: 'is_var_text_label16_equal_to_text_label',
        template: '{s1} == {s2}',
        scmParams: [
            {
                name: 's1',
                type: 'var'
            },
            {
                name: 's2',
                type: 'str'
            }
        ]
    },
    {
        id: 0x08FA,
        hex: '08FA',
        name: 'is_lvar_text_label16_equal_to_text_label',
        template: '{s1} == {s2}',
        scmParams: [
            {
                name: 's1',
                type: 'var'
            },
            {
                name: 's2',
                type: 'str'
            }
        ]
    },
    {
        id: 0x0DD8,
        hex: '0DD8',
        name: 'read_memory',
        template: '{out} = read_memory {addr} size {size} ib {ib}',
        scmParams: [
            {
                name: 'addr',
                type: 'int'
            },
            {
                name: 'size',
                type: 'int'
            },
            {
                name: 'ib',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    },
    {
        id: 0x0DD9,
        hex: '0DD9',
        name: 'write_memory',
        template: 'write_memory {addr} value {val} size {size} ib {ib} vp {vp}',
        scmParams: [
            {
                name: 'addr',
                type: 'int'
            },
            {
                name: 'val',
                type: 'any'
            },
            {
                name: 'size',
                type: 'int'
            },
            {
                name: 'ib',
                type: 'int'
            },
            {
                name: 'vp',
                type: 'int'
            }
        ]
    },
    {
        id: 0x0DDE,
        hex: '0DDE',
        name: 'call_function_mobile',
        template: 'call_function {addr} ib {ib} type {type} value {val}',
        scmParams: [
            {
                name: 'addr',
                type: 'int'
            },
            {
                name: 'ib',
                type: 'int'
            },
            {
                name: 'type',
                type: 'str'
            },
            {
                name: 'val',
                type: 'any'
            }
        ],
        vararg: true
    },
    {
        id: 0x0DE0,
        hex: '0DE0',
        name: 'get_touch_point_state',
        template: '{out} = get_touch_point_state {point} mintime {ms}',
        scmParams: [
            {
                name: 'point',
                type: 'int'
            },
            {
                name: 'ms',
                type: 'int'
            },
            {
                name: 'out',
                type: 'var'
            }
        ]
    }
];
const OPCODE_BY_ID = new Map();
for (const op of OPCODES){
    OPCODE_BY_ID.set(op.id, op);
}
const BUILTIN_OPCODE_BY_ID = new Map();
const BUILTIN_MNEMONIC_TO_OPCODE = new Map();
const BUILTIN_DOT_MAP = new Map();
const BUILTIN_ENUMS = new Map();
const EXTERNAL_OPCODE_BY_ID = new Map();
const EXTERNAL_MNEMONIC_TO_OPCODE = new Map();
const EXTERNAL_DOT_MAP = new Map();
const EXTERNAL_ENUMS = new Map();
let EXTERNAL_META = {
    synced: false,
    source: 'Integrado',
    commandCount: OPCODES.length,
    dotCount: 22,
    syncedAt: 0
};
function computeTotalUniqueCommands() {
    const s = new Set(OPCODE_BY_ID.keys());
    for (const id of BUILTIN_OPCODE_BY_ID.keys())s.add(id);
    for (const id of EXTERNAL_OPCODE_BY_ID.keys())s.add(id);
    return s.size;
}
function resolveOpcodeDef(id) {
    return OPCODE_BY_ID.get(id) ?? EXTERNAL_OPCODE_BY_ID.get(id) ?? BUILTIN_OPCODE_BY_ID.get(id);
}
function ingestCatalogIntoMaps(payload, opcodeMap, mnemonicMap, dotMap, enumMap) {
    opcodeMap.clear();
    mnemonicMap.clear();
    dotMap.clear();
    enumMap.clear();
    let dotCount = 0;
    let enumCount = 0;
    const pushDot = (key, def)=>{
        const arr = dotMap.get(key) || [];
        if (!arr.some((d)=>d.id === def.id)) {
            arr.push(def);
            dotMap.set(key, arr);
            dotCount++;
        }
    };
    if (payload && Array.isArray(payload.commands)) {
        for (const cmd of payload.commands){
            if (typeof cmd.id !== 'number' || !cmd.name) continue;
            const baseId = cmd.id & 0x7fff;
            const hex = baseId.toString(16).toUpperCase().padStart(4, '0');
            const inputs = Array.isArray(cmd.inputs) ? cmd.inputs : [];
            const outputs = Array.isArray(cmd.outputs) ? cmd.outputs : [];
            const scmParams = [];
            const inParts = [];
            const outParts = [];
            inputs.forEach((t, idx)=>{
                const slot = `in${idx}`;
                scmParams.push({
                    name: slot,
                    type: t || 'any'
                });
                inParts.push(`{${slot}}`);
            });
            outputs.forEach((t, idx)=>{
                const slot = `out${idx}`;
                scmParams.push({
                    name: slot,
                    type: t || 'var'
                });
                outParts.push(`{${slot}}`);
            });
            const lowerName = cmd.name.toLowerCase();
            let template = lowerName;
            if (outputs.length === 1) {
                template = `{out0} = ${lowerName}${inParts.length ? ' ' + inParts.join(' ') : ''}`;
            } else {
                const all = [
                    ...inParts,
                    ...outParts
                ];
                if (all.length) template = `${lowerName} ${all.join(' ')}`;
            }
            const def = {
                id: baseId,
                hex,
                name: lowerName,
                template,
                scmParams,
                vararg: Boolean(cmd.vararg),
                isSbl: true,
                cls: cmd.cls,
                member: cmd.member,
                inputCount: inputs.length,
                outputCount: outputs.length,
                isConstructor: Boolean(cmd.isConstructor)
            };
            if (!opcodeMap.has(baseId)) {
                opcodeMap.set(baseId, def);
            }
            if (!mnemonicMap.has(lowerName)) {
                mnemonicMap.set(lowerName, baseId);
            }
            if (cmd.cls && cmd.member) {
                const clsLow = cmd.cls.toLowerCase();
                const memLow = cmd.member.toLowerCase();
                pushDot(`${clsLow}.${memLow}`, def);
                if (clsLow === 'char') pushDot(`actor.${memLow}`, def);
                if (clsLow === 'car') pushDot(`vehicle.${memLow}`, def);
            }
            if (Array.isArray(cmd.aliases)) {
                for (const pair of cmd.aliases){
                    if (!Array.isArray(pair) || pair.length < 2) continue;
                    const aClsLow = String(pair[0]).toLowerCase();
                    const aMemLow = String(pair[1]).toLowerCase();
                    pushDot(`${aClsLow}.${aMemLow}`, def);
                    if (aClsLow === 'char') pushDot(`actor.${aMemLow}`, def);
                    if (aClsLow === 'car') pushDot(`vehicle.${aMemLow}`, def);
                }
            }
        }
    }
    if (payload && payload.enums && typeof payload.enums === 'object') {
        for (const [enumName, entries] of Object.entries(payload.enums)){
            if (!entries || typeof entries !== 'object') continue;
            for (const [memberName, val] of Object.entries(entries)){
                if (typeof val === 'number' || typeof val === 'string') {
                    enumMap.set(`${enumName.toUpperCase()}.${memberName.toUpperCase()}`, val);
                    enumCount++;
                }
            }
        }
    }
    return {
        dotCount,
        enumCount
    };
}
function loadBuiltinCatalog(payload) {
    const { dotCount, enumCount } = ingestCatalogIntoMaps(payload, BUILTIN_OPCODE_BY_ID, BUILTIN_MNEMONIC_TO_OPCODE, BUILTIN_DOT_MAP, BUILTIN_ENUMS);
    const totalUnique = computeTotalUniqueCommands();
    if (!EXTERNAL_META.synced) {
        EXTERNAL_META = {
            synced: false,
            source: payload?.source || 'Integrado',
            commandCount: totalUnique,
            dotCount,
            syncedAt: 0
        };
    } else {
        EXTERNAL_META.commandCount = totalUnique;
    }
    return {
        commandCount: totalUnique,
        dotCount,
        enumCount
    };
}
function clearExternalCatalog() {
    EXTERNAL_OPCODE_BY_ID.clear();
    EXTERNAL_MNEMONIC_TO_OPCODE.clear();
    EXTERNAL_DOT_MAP.clear();
    EXTERNAL_ENUMS.clear();
    EXTERNAL_META = {
        synced: false,
        source: 'Integrado',
        commandCount: computeTotalUniqueCommands(),
        dotCount: BUILTIN_DOT_MAP.size || 22,
        syncedAt: 0
    };
}
function loadExternalCatalog(payload) {
    const { dotCount, enumCount } = ingestCatalogIntoMaps(payload, EXTERNAL_OPCODE_BY_ID, EXTERNAL_MNEMONIC_TO_OPCODE, EXTERNAL_DOT_MAP, EXTERNAL_ENUMS);
    const totalUnique = computeTotalUniqueCommands();
    EXTERNAL_META = {
        synced: EXTERNAL_OPCODE_BY_ID.size > 0,
        source: payload?.source || 'Sanny Builder Library (GitHub)',
        commandCount: totalUnique,
        dotCount,
        syncedAt: payload?.syncedAt || Date.now()
    };
    return {
        commandCount: totalUnique,
        dotCount,
        enumCount
    };
}
function getCatalogStats() {
    return {
        ...EXTERNAL_META,
        commandCount: computeTotalUniqueCommands()
    };
}
function getCatalogKeywords() {
    const words = new Set();
    for (const op of BUILTIN_OPCODE_BY_ID.values())words.add(op.name);
    for (const op of EXTERNAL_OPCODE_BY_ID.values())words.add(op.name);
    for (const dotKey of BUILTIN_DOT_MAP.keys())words.add(dotKey);
    for (const dotKey of EXTERNAL_DOT_MAP.keys())words.add(dotKey);
    return Array.from(words);
}
function stripLinesWithComments(lines) {
    const outLines = [];
    let inSlashStar = false;
    let inCurly = false;
    for (const line of lines){
        let inSingle = false;
        let inDouble = false;
        let out = '';
        for(let i = 0; i < line.length; i++){
            const ch = line[i];
            if (inSlashStar) {
                if (ch === '*' && line[i + 1] === '/') {
                    inSlashStar = false;
                    i++;
                }
                continue;
            }
            if (inCurly) {
                if (ch === '}') {
                    inCurly = false;
                }
                continue;
            }
            if (ch === "'" && !inDouble) {
                inSingle = !inSingle;
                out += ch;
            } else if (ch === '"' && !inSingle) {
                inDouble = !inDouble;
                out += ch;
            } else if (!inSingle && !inDouble) {
                if (ch === '/' && line[i + 1] === '/') break;
                if (ch === ';') break;
                if (ch === '/' && line[i + 1] === '*') {
                    inSlashStar = true;
                    i++;
                    continue;
                }
                if (ch === '{' && line[i + 1] !== '$') {
                    inCurly = true;
                    continue;
                }
                out += ch;
            } else {
                out += ch;
            }
        }
        outLines.push(out.trim());
    }
    return outLines;
}
function stripOuterParens(expr) {
    let s = expr.trim();
    while(s.startsWith('(') && s.endsWith(')')){
        let depth = 0;
        let inSingle = false;
        let inDouble = false;
        let wrapsWhole = true;
        for(let i = 0; i < s.length; i++){
            const ch = s[i];
            if (ch === "'" && !inDouble) inSingle = !inSingle;
            else if (ch === '"' && !inSingle) inDouble = !inDouble;
            else if (!inSingle && !inDouble) {
                if (ch === '(') depth++;
                else if (ch === ')') {
                    depth--;
                    if (depth === 0 && i < s.length - 1) {
                        wrapsWhole = false;
                        break;
                    }
                }
            }
        }
        if (wrapsWhole && depth === 0) {
            s = s.slice(1, -1).trim();
        } else {
            break;
        }
    }
    return s;
}
function splitCompoundConditions(expr) {
    const trimmed = stripOuterParens(expr);
    const parts = [];
    let mode = null;
    let cur = '';
    let inSingle = false;
    let inDouble = false;
    let parenDepth = 0;
    for(let i = 0; i < trimmed.length; i++){
        const ch = trimmed[i];
        if (ch === "'" && !inDouble) {
            inSingle = !inSingle;
            cur += ch;
            continue;
        }
        if (ch === '"' && !inSingle) {
            inDouble = !inDouble;
            cur += ch;
            continue;
        }
        if (!inSingle && !inDouble) {
            if (ch === '(') parenDepth++;
            else if (ch === ')' && parenDepth > 0) parenDepth--;
            if (parenDepth === 0) {
                const rest = trimmed.slice(i);
                const m = /^\s+(and|or)\s+/i.exec(rest);
                if (m) {
                    const foundMode = m[1].toLowerCase();
                    if (mode === null || mode === foundMode) {
                        mode = foundMode;
                        if (cur.trim()) parts.push(stripOuterParens(cur.trim()));
                        cur = '';
                        i += m[0].length - 1;
                        continue;
                    }
                }
            }
        }
        cur += ch;
    }
    if (cur.trim()) parts.push(stripOuterParens(cur.trim()));
    if (mode && parts.length > 1) {
        return {
            mode,
            parts
        };
    }
    return null;
}
function replaceConstantsOutsideStrings(line, consts, extraConsts) {
    if (consts.size === 0 && (!extraConsts || extraConsts.size === 0) && EXTERNAL_ENUMS.size === 0 && BUILTIN_ENUMS.size === 0) return line;
    let out = '';
    let i = 0;
    let inSingle = false;
    let inDouble = false;
    while(i < line.length){
        const ch = line[i];
        if (ch === "'" && !inDouble) {
            inSingle = !inSingle;
            out += ch;
            i++;
            continue;
        }
        if (ch === '"' && !inSingle) {
            inDouble = !inDouble;
            out += ch;
            i++;
            continue;
        }
        if (!inSingle && !inDouble && /[A-Za-z_]/.test(ch)) {
            const prev = i > 0 ? line[i - 1] : '';
            let j = i;
            while(j < line.length && /[A-Za-z0-9_]/.test(line[j]))j++;
            const word = line.slice(i, j);
            if ((prev === '' || !'$#@:.'.includes(prev)) && line[j] === '.' && j + 1 < line.length && /[A-Za-z0-9_]/.test(line[j + 1])) {
                let k = j + 1;
                while(k < line.length && /[A-Za-z0-9_]/.test(line[k]))k++;
                const member = line.slice(j + 1, k);
                const enumKey = `${word.toUpperCase()}.${member.toUpperCase()}`;
                const enumVal = EXTERNAL_ENUMS.get(enumKey) ?? BUILTIN_ENUMS.get(enumKey);
                if (enumVal !== undefined) {
                    if (typeof enumVal === 'string') {
                        out += enumVal.length <= 7 && !enumVal.includes("'") ? `'${enumVal}'` : `"${enumVal}"`;
                    } else {
                        out += String(enumVal);
                    }
                    i = k;
                    continue;
                }
            }
            if ((prev === '' || !'$#@:.'.includes(prev)) && line[j] !== '(') {
                const upperWord = word.toUpperCase();
                const val = extraConsts?.get(upperWord) ?? consts.get(upperWord);
                if (val !== undefined) {
                    out += val;
                    i = j;
                    continue;
                }
            }
            out += word;
            i = j;
            continue;
        }
        out += ch;
        i++;
    }
    return out;
}
function normalizeDotSyntax(line) {
    let work = line.trim();
    const varPattern = '(?:[svSV]?\\$[A-Za-z0-9_]+|\\d+@[svSV]?(?:\\([^)]+\\))?|\\$[A-Za-z0-9_]+\\([^)]+\\))';
    const assignDot = new RegExp(`^(${varPattern}(?:\\s*,\\s*${varPattern})*)\\s*=\\s*([A-Za-z_][A-Za-z0-9_]*)\\.([A-Za-z0-9_]+)\\((.*)\\)$`).exec(work);
    if (assignDot) {
        const [, rawLhs, cls, method, rawArgs] = assignDot;
        const lhsList = splitCallArgs(rawLhs);
        const args = splitCallArgs(rawArgs);
        const key = `${cls.toLowerCase()}.${method.toLowerCase()}`;
        if (lhsList.length === 1) {
            const lhs = lhsList[0];
            switch(key){
                case 'car.create':
                    return `${lhs} = create_car ${args[0] || ''} at ${args.slice(1).join(' ')}`;
                case 'actor.currentcar':
                case 'char.currentcar':
                    return `${lhs} = actor ${args[0] || ''} car`;
                case 'actor.health':
                case 'char.health':
                    return `${lhs} = actor ${args[0] || ''} health`;
                case 'car.health':
                case 'vehicle.health':
                    return `${lhs} = car ${args[0] || ''} health`;
                case 'car.speed':
                case 'vehicle.speed':
                    return `${lhs} = car ${args[0] || ''} speed`;
                case 'player.wantedlevel':
                    return `${lhs} = player ${args[0] || ''} wanted_level`;
            }
        }
        const candidates = EXTERNAL_DOT_MAP.get(key) ?? BUILTIN_DOT_MAP.get(key);
        if (candidates && candidates.length > 0) {
            const match = candidates.find((d)=>(d.outputCount || 0) === lhsList.length && (d.vararg || (d.inputCount || 0) === args.length)) || candidates.find((d)=>(d.outputCount || 0) === lhsList.length) || candidates[0];
            if (lhsList.length === 1 && (match.outputCount || 0) === 1) {
                return `${match.hex}: ${lhsList[0]} = ${match.name}${args.length ? ' ' + args.join(' ') : ''}`;
            }
            return `${match.hex}: ${match.name}${args.length ? ' ' + args.join(' ') : ''} ${lhsList.join(' ')}`.trim();
        }
    }
    const callDot = /^(not\s+)?([A-Za-z_][A-Za-z0-9_]*)\.([A-Za-z0-9_]+)\((.*)\)$/i.exec(work);
    if (callDot) {
        const [, notPrefix, cls, method, rawArgs] = callDot;
        const neg = notPrefix ? 'not ' : '';
        const args = splitCallArgs(rawArgs);
        const key = `${cls.toLowerCase()}.${method.toLowerCase()}`;
        switch(key){
            case 'model.load':
                return `${neg}load_model ${args[0] || ''}`;
            case 'model.available':
                return `${neg}model ${args[0] || ''} available`;
            case 'model.destroy':
                return `${neg}release_model ${args[0] || ''}`;
            case 'model.loadrequested':
                return `${neg}load_requested_models`;
            case 'player.defined':
                return `${neg}player ${args[0] || ''} defined`;
            case 'actor.defined':
                return `${neg}actor ${args[0] || ''} defined`;
            case 'actor.driving':
                return `${neg}actor ${args[0] || ''} driving`;
            case 'actor.putat':
                return `${neg}put_actor ${args[0] || ''} at ${args.slice(1).join(' ')}`;
            case 'actor.storepos':
                return `${neg}store_actor ${args[0] || ''} position_to ${args.slice(1).join(' ')}`;
            case 'actor.giveweapon':
                return `${neg}give_actor ${args[0] || ''} weapon ${args[1] || ''} ammo ${args[2] || ''}`;
            case 'actor.removereferences':
                return `${neg}remove_references_to_actor ${args[0] || ''}`;
            case 'car.defined':
                return `${neg}car ${args[0] || ''} defined`;
            case 'car.wrecked':
                return `${neg}car ${args[0] || ''} wrecked`;
            case 'car.destroy':
                return `${neg}destroy_car ${args[0] || ''}`;
            case 'car.removereferences':
                return `${neg}remove_references_to_car ${args[0] || ''}`;
            case 'car.repair':
                return `${neg}repair_car ${args[0] || ''}`;
            case 'text.printhighpriority':
            case 'game.texthighpriority':
                return `${neg}show_text_highpriority ${args[0] || ''} time ${args[1] || '2000'}`;
        }
        const candidates = EXTERNAL_DOT_MAP.get(key) ?? BUILTIN_DOT_MAP.get(key);
        if (candidates && candidates.length > 0) {
            const match = candidates.find((d)=>!d.vararg && d.scmParams.length === args.length) || candidates.find((d)=>d.vararg && args.length >= d.scmParams.length) || candidates[0];
            if ((match.outputCount || 0) === 1 && args.length === (match.inputCount || 0) + 1) {
                const outArg = args[args.length - 1];
                const inArgs = args.slice(0, -1);
                return `${neg}${match.hex}: ${outArg} = ${match.name}${inArgs.length ? ' ' + inArgs.join(' ') : ''}`;
            }
            return `${neg}${match.hex}: ${match.name}${args.length ? ' ' + args.join(' ') : ''}`;
        }
    }
    const propAssign = /^([A-Za-z_][A-Za-z0-9_]*)\.([A-Za-z0-9_]+)\(([^)]*)\)\s*(=|\+=)\s*(.+)$/.exec(work);
    if (propAssign) {
        const [, cls, prop, target, op, val] = propAssign;
        const clsLow = cls.toLowerCase();
        const propLow = prop.toLowerCase();
        const key = `${clsLow}.${propLow}`;
        if ((key === 'actor.health' || key === 'char.health') && op === '=') return `set_actor ${target.trim()} health_to ${val.trim()}`;
        if ((key === 'car.health' || key === 'vehicle.health') && op === '=') return `set_car ${target.trim()} health_to ${val.trim()}`;
        if (key === 'player.wantedlevel' && op === '=') return `set_player ${target.trim()} wanted_level_to ${val.trim()}`;
        if (key === 'player.money' && op === '+=') return `player ${target.trim()} money += ${val.trim()}`;
        if ((key === 'actor.armour' || key === 'char.armour') && op === '+=') return `actor ${target.trim()} armour += ${val.trim()}`;
        if (op === '=') {
            const setterCandidates = EXTERNAL_DOT_MAP.get(`${clsLow}.set${propLow}`) || EXTERNAL_DOT_MAP.get(`${clsLow}.${propLow}`) || BUILTIN_DOT_MAP.get(`${clsLow}.set${propLow}`) || BUILTIN_DOT_MAP.get(`${clsLow}.${propLow}`);
            if (setterCandidates && setterCandidates.length > 0) {
                const targetArgs = splitCallArgs(target);
                const allArgs = [
                    ...targetArgs,
                    val.trim()
                ];
                const match = setterCandidates.find((d)=>!d.vararg && d.scmParams.length === allArgs.length) || setterCandidates[0];
                return `${match.hex}: ${match.name} ${allArgs.join(' ')}`;
            }
        }
    }
    return work;
}
function splitCallArgs(raw) {
    const args = [];
    let cur = '';
    let inSingle = false;
    let inDouble = false;
    let parenDepth = 0;
    for(let i = 0; i < raw.length; i++){
        const ch = raw[i];
        if (ch === "'" && !inDouble) inSingle = !inSingle;
        else if (ch === '"' && !inSingle) inDouble = !inDouble;
        else if (!inSingle && !inDouble) {
            if (ch === '(') parenDepth++;
            else if (ch === ')' && parenDepth > 0) parenDepth--;
        }
        if (ch === ',' && !inSingle && !inDouble && parenDepth === 0) {
            if (cur.trim()) args.push(cur.trim());
            cur = '';
        } else {
            cur += ch;
        }
    }
    if (cur.trim()) args.push(cur.trim());
    return args;
}
function splitRetArgs(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    let hasTopComma = false;
    let inSingle = false;
    let inDouble = false;
    let parenDepth = 0;
    for(let i = 0; i < trimmed.length; i++){
        const ch = trimmed[i];
        if (ch === "'" && !inDouble) inSingle = !inSingle;
        else if (ch === '"' && !inSingle) inDouble = !inDouble;
        else if (!inSingle && !inDouble) {
            if (ch === '(') parenDepth++;
            else if (ch === ')' && parenDepth > 0) parenDepth--;
            else if (ch === ',' && parenDepth === 0) {
                hasTopComma = true;
                break;
            }
        }
    }
    if (hasTopComma) return splitCallArgs(trimmed);
    const args = [];
    let cur = '';
    inSingle = false;
    inDouble = false;
    parenDepth = 0;
    for(let i = 0; i < trimmed.length; i++){
        const ch = trimmed[i];
        if (ch === "'" && !inDouble) inSingle = !inSingle;
        else if (ch === '"' && !inSingle) inDouble = !inDouble;
        else if (!inSingle && !inDouble) {
            if (ch === '(') parenDepth++;
            else if (ch === ')' && parenDepth > 0) parenDepth--;
        }
        if ((ch === ' ' || ch === '\t') && !inSingle && !inDouble && parenDepth === 0) {
            if (cur.trim()) args.push(cur.trim());
            cur = '';
        } else {
            cur += ch;
        }
    }
    if (cur.trim()) args.push(cur.trim());
    return args;
}
function preprocessAndExpandBlocks(lines, errors) {
    const mainLowered = [];
    const fnLowered = [];
    const constants = new Map();
    const varTypes = new Map();
    const blockStack = [];
    const strippedLines = stripLinesWithComments(lines);
    const knownFunctions = new Map();
    for(let i = 0; i < strippedLines.length; i++){
        const c = strippedLines[i];
        const fnScan = /^function\s+([A-Za-z_][A-Za-z0-9_]*)\b/i.exec(c);
        if (fnScan) {
            const upper = fnScan[1].toUpperCase();
            if (!knownFunctions.has(upper)) {
                knownFunctions.set(upper, {
                    name: fnScan[1],
                    label: upper
                });
            }
        }
    }
    let detectedFormat;
    let hasCleoDirective = false;
    let inConstBlock = false;
    let inVarBlock = false;
    let inHexBlock = false;
    let hexBuffer = [];
    let hexStartLine = 1;
    let labelSeq = 0;
    let activeFn = null;
    const definedFnLabels = new Set();
    const nextId = ()=>++labelSeq;
    const fnVarPattern = '(?:[svSV]?\\$[A-Za-z0-9_]+(?:\\([^)]+\\))?|\\d+@[svSV]?(?:\\([^)]+\\))?)';
    const fnAssignRe = new RegExp(`^(${fnVarPattern}(?:\\s*,\\s*${fnVarPattern})*)\\s*=\\s*([A-Za-z_][A-Za-z0-9_]*)\\((.*)\\)$`);
    const fnCallRe = /^(not\s+)?([A-Za-z_][A-Za-z0-9_]*)\((.*)\)$/i;
    const rewriteUserFnCall = (expr)=>{
        const assignMatch = fnAssignRe.exec(expr);
        if (assignMatch) {
            const [, rawLhs, fnName, rawArgs] = assignMatch;
            const fnInfo = knownFunctions.get(fnName.toUpperCase());
            if (fnInfo) {
                const lhsList = splitCallArgs(rawLhs);
                const args = splitCallArgs(rawArgs);
                return `0AB1: cleo_call @${fnInfo.label} ${args.length}${args.length ? ' ' + args.join(' ') : ''}${lhsList.length ? ' ' + lhsList.join(' ') : ''}`;
            }
        }
        const callMatch = fnCallRe.exec(expr);
        if (callMatch) {
            const [, notPrefix, fnName, rawArgs] = callMatch;
            const fnInfo = knownFunctions.get(fnName.toUpperCase());
            if (fnInfo) {
                const neg = notPrefix ? 'not ' : '';
                const args = splitCallArgs(rawArgs);
                return `${neg}0AB1: cleo_call @${fnInfo.label} ${args.length}${args.length ? ' ' + args.join(' ') : ''}`;
            }
        }
        return expr;
    };
    const emit = (lineNum, text, isReturn = false)=>{
        const top = blockStack[blockStack.length - 1];
        if (top && top.kind === 'if_pending_then') {
            top.conditions.push({
                lineNum,
                text,
                ...activeFn ? {
                    scopeVarTypes: activeFn.scopedVarTypes
                } : {}
            });
        } else if (activeFn) {
            fnLowered.push({
                lineNum,
                text,
                scopeVarTypes: activeFn.scopedVarTypes
            });
            activeFn.lastEmittedWasReturn = isReturn || /^(?:0AB2\s*:|cleo_return\b)/i.test(text.trim());
        } else {
            mainLowered.push({
                lineNum,
                text
            });
        }
    };
    for(let i = 0; i < lines.length; i++){
        const lineNum = i + 1;
        const rawLine = lines[i];
        const clean = strippedLines[i];
        if (!clean) continue;
        if (clean.startsWith('{$')) {
            const dirMatch = /^\{\$CLEO(?:\s+\.(csa|csi|cs))?\}$/i.exec(clean);
            if (dirMatch) {
                hasCleoDirective = true;
                if (dirMatch[1]) {
                    const ext = dirMatch[1].toLowerCase();
                    detectedFormat = ext === 'csi' ? 'csi' : 'csa';
                }
                continue;
            }
            if (/^\{\$(?:NOSOURCE|VERSION|USE|INCLUDE|I|O|CLEO_OPT|EXTERNAL|DEFINE)\b.*\}$/i.test(clean)) {
                continue;
            }
            errors.push({
                line: lineNum,
                message: `Directiva inválida '${clean}'. Usa {$CLEO .csa} o {$CLEO .csi}.`,
                codeLine: rawLine.trim()
            });
            continue;
        }
        if (inHexBlock) {
            if (/^end$/i.test(clean)) {
                inHexBlock = false;
                const hexEntry = {
                    lineNum: hexStartLine,
                    text: '__RAW_HEX__',
                    rawHex: new Uint8Array(hexBuffer)
                };
                if (activeFn) {
                    fnLowered.push(hexEntry);
                    activeFn.lastEmittedWasReturn = false;
                } else {
                    mainLowered.push(hexEntry);
                }
                hexBuffer = [];
                continue;
            }
            const cleanedHex = clean.replace(/\s+/g, '');
            if (!/^[0-9a-fA-F]+$/.test(cleanedHex) || cleanedHex.length % 2 !== 0) {
                errors.push({
                    line: lineNum,
                    message: `Bytes hexadecimales inválidos dentro de bloque hex..end: '${clean}'.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            for(let h = 0; h < cleanedHex.length; h += 2){
                hexBuffer.push(parseInt(cleanedHex.slice(h, h + 2), 16));
            }
            continue;
        }
        if (inConstBlock) {
            if (/^end$/i.test(clean)) {
                inConstBlock = false;
                continue;
            }
            const cm = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/.exec(clean);
            if (!cm) {
                errors.push({
                    line: lineNum,
                    message: `Declaración const inválida: '${clean}'. Usa NOMBRE = VALOR.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            constants.set(cm[1].toUpperCase(), cm[2].trim());
            continue;
        }
        if (inVarBlock) {
            if (/^end$/i.test(clean)) {
                inVarBlock = false;
                continue;
            }
            const vm = /^(.+?)\s*:\s*(int|float|string|str)$/i.exec(clean);
            if (!vm) {
                errors.push({
                    line: lineNum,
                    message: `Declaración var inválida: '${clean}'. Usa $VAR : Int | Float | String.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            const varNames = vm[1].split(',').map((s)=>s.trim()).filter(Boolean);
            const t = vm[2].toLowerCase();
            const mappedType = t === 'float' ? 'float' : t === 'int' ? 'int' : 'str';
            let invalidVar = false;
            for (const vn of varNames){
                if (!/^(\$[A-Za-z0-9_]+|\d+@)$/.test(vn)) {
                    errors.push({
                        line: lineNum,
                        message: `Nombre de variable inválido '${vn}' en bloque var.`,
                        codeLine: rawLine.trim()
                    });
                    invalidVar = true;
                    break;
                }
                varTypes.set(vn.toUpperCase(), mappedType);
            }
            if (invalidVar) continue;
            continue;
        }
        if (/^const$/i.test(clean)) {
            inConstBlock = true;
            continue;
        }
        const inlineConst = /^const\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/i.exec(clean);
        if (inlineConst) {
            constants.set(inlineConst[1].toUpperCase(), inlineConst[2].trim());
            continue;
        }
        if (/^var$/i.test(clean)) {
            inVarBlock = true;
            continue;
        }
        if (/^hex$/i.test(clean)) {
            inHexBlock = true;
            hexStartLine = lineNum;
            hexBuffer = [];
            continue;
        }
        if (/^function\b/i.test(clean)) {
            const fnDecl = /^function\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:\(([^)]*)\))?(?:\s*:\s*(int|float|string|str))?$/i.exec(clean);
            if (!fnDecl) {
                errors.push({
                    line: lineNum,
                    message: `Declaración 'function' inválida: '${clean}'. Usa function Nombre(param: Tipo) ... end.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            if (activeFn !== null) {
                errors.push({
                    line: lineNum,
                    message: `No se pueden anidar funciones ('function ${fnDecl[1]}' dentro de '${activeFn.name}').`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            if (blockStack.length > 0) {
                errors.push({
                    line: lineNum,
                    message: `No se puede declarar 'function' dentro de un bloque abierto (línea ${blockStack[blockStack.length - 1].openLine}).`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            const fnName = fnDecl[1];
            const fnLabel = fnName.toUpperCase();
            if (definedFnLabels.has(fnLabel)) {
                errors.push({
                    line: lineNum,
                    message: `Función duplicada '${fnName}'.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            definedFnLabels.add(fnLabel);
            const paramAliases = new Map();
            const scopedVarTypes = new Map();
            for (const [k, v] of varTypes.entries()){
                if (k.startsWith('$')) scopedVarTypes.set(k, v);
            }
            const rawParams = fnDecl[2] ? splitCallArgs(fnDecl[2]) : [];
            let nextSlot = 0;
            for (const rawP of rawParams){
                const pm = /^([A-Za-z_][A-Za-z0-9_]*|\d+@)\s*(?::\s*(int|float|string|str))?$/i.exec(rawP);
                if (!pm) {
                    errors.push({
                        line: lineNum,
                        message: `Parámetro inválido '${rawP}' en función '${fnName}'.`,
                        codeLine: rawLine.trim()
                    });
                    continue;
                }
                const pIdent = pm[1];
                const pTypeRaw = pm[2]?.toLowerCase();
                let slotIdx;
                if (pIdent.endsWith('@')) {
                    slotIdx = parseInt(pIdent.slice(0, -1), 10);
                    nextSlot = slotIdx + 1;
                } else {
                    slotIdx = nextSlot++;
                    paramAliases.set(pIdent.toUpperCase(), `${slotIdx}@`);
                }
                if (pTypeRaw) {
                    scopedVarTypes.set(`${slotIdx}@`, pTypeRaw === 'float' ? 'float' : pTypeRaw === 'int' ? 'int' : 'str');
                }
            }
            activeFn = {
                name: fnName,
                label: fnLabel,
                paramAliases,
                scopedVarTypes,
                lastEmittedWasReturn: false
            };
            emit(lineNum, `:${fnLabel}`);
            blockStack.push({
                kind: 'function',
                id: nextId(),
                openLine: lineNum,
                name: fnName,
                label: fnLabel
            });
            continue;
        }
        let substituted = rewriteUserFnCall(normalizeDotSyntax(replaceConstantsOutsideStrings(clean, constants, activeFn?.paramAliases)));
        const retMatch = /^ret(?:\s*\((.*)\)|\s+(.*))?$/i.exec(substituted);
        if (retMatch) {
            if (!activeFn) {
                errors.push({
                    line: lineNum,
                    message: `'ret' solo puede usarse dentro de una función ('function ... end').`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            const rawRet = (retMatch[1] ?? retMatch[2] ?? '').trim();
            const retArgs = splitRetArgs(rawRet);
            emit(lineNum, `0AB2: cleo_return ${retArgs.length}${retArgs.length ? ' ' + retArgs.join(' ') : ''}`, true);
            continue;
        }
        const incDecFn = /^(inc|dec)\(\s*((?:\$[A-Za-z0-9_]+|\d+@)(?:\([^)]+\))?)(?:\s*,\s*(-?(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)))?\s*\)$/i.exec(substituted);
        if (incDecFn) {
            const op = incDecFn[1].toLowerCase() === 'inc' ? '+=' : '-=';
            const step = incDecFn[3] ?? '1';
            substituted = `${incDecFn[2]} ${op} ${step}`;
        } else {
            const postIncDec = /^((?:\$[A-Za-z0-9_]+|\d+@)(?:\([^)]+\))?)(\+\+|--)$/.exec(substituted);
            if (postIncDec) {
                substituted = `${postIncDec[1]} ${postIncDec[2] === '++' ? '+=' : '-='} 1`;
            }
        }
        const ifOpenMatch = /^if(?:\s+(and|or))?$/i.exec(substituted);
        if (ifOpenMatch) {
            let hasThenAhead = false;
            for(let k = i + 1; k < strippedLines.length; k++){
                const ahead = strippedLines[k].toLowerCase();
                if (!ahead) continue;
                if (ahead === 'then') {
                    hasThenAhead = true;
                    break;
                }
                if (/^(?:[0-9a-f]{4}:\s*)?(?:jf|else_jump|jump_if_false)\b/.test(ahead) || ahead.startsWith(':') || /^if\b/.test(ahead)) {
                    break;
                }
            }
            if (hasThenAhead) {
                blockStack.push({
                    kind: 'if_pending_then',
                    id: nextId(),
                    openLine: lineNum,
                    mode: ifOpenMatch[1]?.toLowerCase() === 'or' ? 'or' : 'and',
                    conditions: []
                });
                continue;
            }
        }
        const inlineIfThen = /^if\s+(.+?)\s+then$/i.exec(substituted);
        if (inlineIfThen) {
            const id = nextId();
            const elseLabel = `__IF_${id}_ELSE`;
            const endLabel = `__IF_${id}_END`;
            const condBody = stripOuterParens(inlineIfThen[1].trim());
            const compound = splitCompoundConditions(condBody);
            if (compound) {
                const modeVal = compound.mode === 'or' ? 20 + Math.min(7, compound.parts.length - 1) : Math.min(7, compound.parts.length - 1);
                emit(lineNum, `00D6: if ${modeVal}`);
                for (const part of compound.parts){
                    emit(lineNum, rewriteUserFnCall(normalizeDotSyntax(stripOuterParens(part))));
                }
            } else {
                emit(lineNum, `00D6: if 0`);
                emit(lineNum, rewriteUserFnCall(normalizeDotSyntax(condBody)));
            }
            emit(lineNum, `004D: jump_if_false @${elseLabel}`);
            blockStack.push({
                kind: 'if_body',
                id,
                openLine: lineNum,
                hasElse: false,
                elseLabel,
                endLabel
            });
            continue;
        }
        if (/^then$/i.test(substituted)) {
            const top = blockStack[blockStack.length - 1];
            if (!top || top.kind !== 'if_pending_then') {
                errors.push({
                    line: lineNum,
                    message: `'then' sin un bloque 'if' previo.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            blockStack.pop();
            const count = top.conditions.length;
            if (count === 0) {
                errors.push({
                    line: lineNum,
                    message: `El bloque 'if' no tiene condiciones antes de 'then'.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            const modeVal = count === 1 ? 0 : top.mode === 'or' ? 20 + Math.min(7, count - 1) : Math.min(7, count - 1);
            const elseLabel = `__IF_${top.id}_ELSE`;
            const endLabel = `__IF_${top.id}_END`;
            emit(top.openLine, `00D6: if ${modeVal}`);
            for (const cond of top.conditions){
                emit(cond.lineNum, cond.text);
            }
            emit(lineNum, `004D: jump_if_false @${elseLabel}`);
            blockStack.push({
                kind: 'if_body',
                id: top.id,
                openLine: top.openLine,
                hasElse: false,
                elseLabel,
                endLabel
            });
            continue;
        }
        if (/^else$/i.test(substituted)) {
            const top = blockStack[blockStack.length - 1];
            if (!top || top.kind !== 'if_body' || top.hasElse) {
                errors.push({
                    line: lineNum,
                    message: `'else' inesperado sin un bloque 'if ... then' abierto.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            top.hasElse = true;
            emit(lineNum, `0002: jump @${top.endLabel}`);
            emit(lineNum, `:${top.elseLabel}`);
            continue;
        }
        const whileMatch = /^while\s+(.+)$/i.exec(substituted);
        if (whileMatch) {
            const id = nextId();
            const startLabel = `__WHILE_${id}_START`;
            const endLabel = `__WHILE_${id}_END`;
            const condExpr = stripOuterParens(whileMatch[1].trim());
            emit(lineNum, `:${startLabel}`);
            if (!/^(true|1)$/i.test(condExpr)) {
                const compound = splitCompoundConditions(condExpr);
                if (compound) {
                    const modeVal = compound.mode === 'or' ? 20 + Math.min(7, compound.parts.length - 1) : Math.min(7, compound.parts.length - 1);
                    emit(lineNum, `00D6: if ${modeVal}`);
                    for (const part of compound.parts){
                        emit(lineNum, rewriteUserFnCall(normalizeDotSyntax(stripOuterParens(part))));
                    }
                } else {
                    emit(lineNum, `00D6: if 0`);
                    emit(lineNum, rewriteUserFnCall(normalizeDotSyntax(condExpr)));
                }
                emit(lineNum, `004D: jump_if_false @${endLabel}`);
            }
            blockStack.push({
                kind: 'while',
                id,
                openLine: lineNum,
                startLabel,
                endLabel
            });
            continue;
        }
        if (/^repeat$/i.test(substituted)) {
            const id = nextId();
            const startLabel = `__REPEAT_${id}_START`;
            const contLabel = `__REPEAT_${id}_CONT`;
            const endLabel = `__REPEAT_${id}_END`;
            emit(lineNum, `:${startLabel}`);
            blockStack.push({
                kind: 'repeat',
                id,
                openLine: lineNum,
                startLabel,
                contLabel,
                endLabel
            });
            continue;
        }
        const untilMatch = /^until\s+(.+)$/i.exec(substituted);
        if (untilMatch) {
            const top = blockStack[blockStack.length - 1];
            if (!top || top.kind !== 'repeat') {
                errors.push({
                    line: lineNum,
                    message: `'until' sin un bloque 'repeat' abierto.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            blockStack.pop();
            const condExpr = stripOuterParens(untilMatch[1].trim());
            emit(lineNum, `:${top.contLabel}`);
            if (!/^(false|0)$/i.test(condExpr)) {
                const compound = splitCompoundConditions(condExpr);
                if (compound) {
                    const modeVal = compound.mode === 'or' ? 20 + Math.min(7, compound.parts.length - 1) : Math.min(7, compound.parts.length - 1);
                    emit(lineNum, `00D6: if ${modeVal}`);
                    for (const part of compound.parts){
                        emit(lineNum, rewriteUserFnCall(normalizeDotSyntax(stripOuterParens(part))));
                    }
                } else {
                    emit(lineNum, `00D6: if 0`);
                    emit(lineNum, rewriteUserFnCall(normalizeDotSyntax(condExpr)));
                }
                emit(lineNum, `004D: jump_if_false @${top.startLabel}`);
            } else {
                emit(lineNum, `0002: jump @${top.startLabel}`);
            }
            emit(lineNum, `:${top.endLabel}`);
            continue;
        }
        const forMatch = /^for\s+(\$[A-Za-z0-9_]+|\d+@)\s*=\s*(.+?)\s+(to|downto)\s+(.+?)(?:\s+step\s+(-?\d+))?$/i.exec(substituted);
        if (forMatch) {
            const [, varName, startVal, dir, endVal, stepRaw] = forMatch;
            const isDown = dir.toLowerCase() === 'downto';
            const stepVal = stepRaw || (isDown ? '-1' : '1');
            const id = nextId();
            const startLabel = `__FOR_${id}_START`;
            const contLabel = `__FOR_${id}_CONT`;
            const endLabel = `__FOR_${id}_END`;
            const isLocal = varName.endsWith('@');
            const endTrimmed = endVal.trim();
            const endIsVar = endTrimmed.startsWith('$') || endTrimmed.endsWith('@');
            const endIsLocal = endTrimmed.endsWith('@');
            emit(lineNum, `${varName} = ${startVal.trim()}`);
            emit(lineNum, `:${startLabel}`);
            emit(lineNum, `00D6: if 0`);
            if (endIsVar) {
                if (isDown) {
                    if (!isLocal && !endIsLocal) emit(lineNum, `not 001C: ${endTrimmed} > ${varName}`);
                    else if (isLocal && endIsLocal) emit(lineNum, `not 001D: ${endTrimmed} > ${varName}`);
                    else emit(lineNum, `not ${endIsLocal ? '001F' : '001E'}: ${endTrimmed} > ${varName}`);
                } else {
                    if (!isLocal && !endIsLocal) emit(lineNum, `not 001C: ${varName} > ${endTrimmed}`);
                    else if (isLocal && endIsLocal) emit(lineNum, `not 001D: ${varName} > ${endTrimmed}`);
                    else emit(lineNum, `not ${isLocal ? '001F' : '001E'}: ${varName} > ${endTrimmed}`);
                }
            } else if (isDown) {
                emit(lineNum, `not ${isLocal ? '001B' : '001A'}: ${endTrimmed} > ${varName}`);
            } else {
                emit(lineNum, `not ${isLocal ? '0019' : '0018'}: ${varName} > ${endTrimmed}`);
            }
            emit(lineNum, `004D: jump_if_false @${endLabel}`);
            blockStack.push({
                kind: 'for',
                id,
                openLine: lineNum,
                varName,
                stepVal,
                startLabel,
                contLabel,
                endLabel
            });
            continue;
        }
        const switchMatch = /^switch\s+(\$[A-Za-z0-9_]+|\d+@)$/i.exec(substituted);
        if (switchMatch) {
            const id = nextId();
            blockStack.push({
                kind: 'switch',
                id,
                openLine: lineNum,
                varName: switchMatch[1],
                caseSeq: 0,
                nextCaseLabel: null,
                hasCaseBody: false,
                inDefault: false,
                endLabel: `__SW_${id}_END`
            });
            continue;
        }
        const caseMatch = /^case\s+(.+)$/i.exec(substituted);
        if (caseMatch) {
            const top = blockStack[blockStack.length - 1];
            if (!top || top.kind !== 'switch' || top.inDefault) {
                errors.push({
                    line: lineNum,
                    message: `'case' inesperado fuera de un bloque 'switch'.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            if (top.nextCaseLabel !== null) {
                if (top.hasCaseBody) {
                    emit(lineNum, `0002: jump @${top.endLabel}`);
                }
                emit(lineNum, `:${top.nextCaseLabel}`);
            }
            top.caseSeq += 1;
            const nextLbl = `__SW_${top.id}_C${top.caseSeq}`;
            top.nextCaseLabel = nextLbl;
            top.hasCaseBody = false;
            emit(lineNum, `00D6: if 0`);
            emit(lineNum, `${top.varName} == ${caseMatch[1].trim()}`);
            emit(lineNum, `004D: jump_if_false @${nextLbl}`);
            continue;
        }
        if (/^default$/i.test(substituted)) {
            const top = blockStack[blockStack.length - 1];
            if (!top || top.kind !== 'switch' || top.inDefault) {
                errors.push({
                    line: lineNum,
                    message: `'default' inesperado fuera de un bloque 'switch'.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            if (top.nextCaseLabel !== null) {
                if (top.hasCaseBody) {
                    emit(lineNum, `0002: jump @${top.endLabel}`);
                }
                emit(lineNum, `:${top.nextCaseLabel}`);
                top.nextCaseLabel = null;
            }
            top.inDefault = true;
            top.hasCaseBody = false;
            continue;
        }
        if (/^break$/i.test(substituted)) {
            const targetBlock = [
                ...blockStack
            ].reverse().find((b)=>b.kind === 'while' || b.kind === 'repeat' || b.kind === 'for' || b.kind === 'switch');
            if (!targetBlock) {
                errors.push({
                    line: lineNum,
                    message: `'break' usado fuera de un bucle o switch.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            emit(lineNum, `0002: jump @${targetBlock.endLabel}`);
            continue;
        }
        if (/^continue$/i.test(substituted)) {
            const loop = [
                ...blockStack
            ].reverse().find((b)=>b.kind === 'while' || b.kind === 'repeat' || b.kind === 'for');
            if (!loop) {
                errors.push({
                    line: lineNum,
                    message: `'continue' usado fuera de un bucle (while/repeat/for).`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            const target = loop.kind === 'while' ? loop.startLabel : loop.contLabel;
            emit(lineNum, `0002: jump @${target}`);
            continue;
        }
        if (/^end$/i.test(substituted)) {
            const top = blockStack[blockStack.length - 1];
            if (!top) {
                errors.push({
                    line: lineNum,
                    message: `'end' inesperado sin un bloque abierto.`,
                    codeLine: rawLine.trim()
                });
                continue;
            }
            blockStack.pop();
            if (top.kind === 'if_body') {
                if (!top.hasElse) emit(lineNum, `:${top.elseLabel}`);
                emit(lineNum, `:${top.endLabel}`);
            } else if (top.kind === 'while') {
                emit(lineNum, `0002: jump @${top.startLabel}`);
                emit(lineNum, `:${top.endLabel}`);
            } else if (top.kind === 'for') {
                emit(lineNum, `:${top.contLabel}`);
                emit(lineNum, `${top.varName} += ${top.stepVal}`);
                emit(lineNum, `0002: jump @${top.startLabel}`);
                emit(lineNum, `:${top.endLabel}`);
            } else if (top.kind === 'switch') {
                if (top.nextCaseLabel !== null) {
                    emit(lineNum, `:${top.nextCaseLabel}`);
                }
                emit(lineNum, `:${top.endLabel}`);
            } else if (top.kind === 'function') {
                if (activeFn && !activeFn.lastEmittedWasReturn) {
                    emit(lineNum, `0AB2: cleo_return 0`, true);
                }
                activeFn = null;
            } else {
                errors.push({
                    line: lineNum,
                    message: `El bloque iniciado en línea ${top.openLine} requiere 'then' o 'until' antes de 'end'.`,
                    codeLine: rawLine.trim()
                });
            }
            continue;
        }
        const activeTop = blockStack[blockStack.length - 1];
        if (activeTop && activeTop.kind === 'switch') {
            activeTop.hasCaseBody = true;
        }
        const triVar = '(?:\\$[a-zA-Z0-9_]+|\\d+@)(?:\\([^)]+\\))?';
        const triLit = '-?(?:0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?)';
        const triMath = new RegExp(`^(${triVar})\\s*=\\s*(${triLit}|${triVar})\\s*(\\+|-|\\*|\\/)\\s*(${triLit}|${triVar})$`).exec(substituted);
        if (triMath) {
            const [, dst, a1, mop, a2] = triMath;
            if (dst.toUpperCase() !== a1.toUpperCase() && dst.toUpperCase() !== a2.toUpperCase()) {
                emit(lineNum, `${dst} = ${a1}`);
                emit(lineNum, `${dst} ${mop}= ${a2}`);
                continue;
            }
        }
        emit(lineNum, substituted);
    }
    if (inConstBlock) errors.push({
        line: lines.length,
        message: `Bloque 'const' sin 'end' de cierre.`
    });
    if (inVarBlock) errors.push({
        line: lines.length,
        message: `Bloque 'var' sin 'end' de cierre.`
    });
    if (inHexBlock) errors.push({
        line: hexStartLine,
        message: `Bloque 'hex' sin 'end' de cierre.`
    });
    for (const unclosed of blockStack){
        const expected = unclosed.kind === 'repeat' ? 'until' : unclosed.kind === 'if_pending_then' ? 'then ... end' : 'end';
        errors.push({
            line: unclosed.openLine,
            message: `Bloque abierto en línea ${unclosed.openLine} sin '${expected}' de cierre.`
        });
    }
    if (fnLowered.length > 0) {
        let lastMainText = '';
        for(let k = mainLowered.length - 1; k >= 0; k--){
            const t = mainLowered[k].text.trim();
            if (!t.startsWith(':') && t !== '__RAW_HEX__') {
                lastMainText = t;
                break;
            }
        }
        const endsSafely = /^(?:(?:0A93|004E|0002|0051|0AB2)\s*:|\s*(?:end_custom_thread|terminate_this_script|jump|goto|return|cleo_return)\b)/i.test(lastMainText);
        if (mainLowered.length > 0 && !endsSafely) {
            mainLowered.push({
                lineNum: lines.length,
                text: '0A93: end_custom_thread'
            });
        }
    }
    const lowered = [
        ...mainLowered,
        ...fnLowered
    ];
    return {
        lowered,
        detectedFormat,
        hasCleoDirective,
        varTypes
    };
}
const MNEMONIC_TO_OPCODE = {
    nop: 0x0000,
    wait: 0x0001,
    jump: 0x0002,
    goto: 0x0002,
    jump_if_false: 0x004d,
    jf: 0x004d,
    else_jump: 0x004d,
    terminate_this_script: 0x004e,
    end_thread: 0x004e,
    gosub: 0x0050,
    return: 0x0051,
    if: 0x00d6,
    text_clear_all: 0x00be,
    clear_prints: 0x00be,
    put_actor: 0x00a1,
    set_char_coordinates: 0x00a1,
    destroy_car: 0x00a6,
    delete_car: 0x00a6,
    destroy_actor: 0x009b,
    delete_char: 0x009b,
    remove_references_to_actor: 0x01c2,
    mark_char_as_no_longer_needed: 0x01c2,
    remove_references_to_car: 0x01c3,
    mark_car_as_no_longer_needed: 0x01c3,
    load_model: 0x0247,
    request_model: 0x0247,
    release_model: 0x0249,
    mark_model_as_no_longer_needed: 0x0249,
    load_requested_models: 0x038b,
    load_all_models_now: 0x038b,
    thread: 0x03a4,
    script_name: 0x03a4,
    end_custom_thread: 0x0a93,
    create_custom_thread: 0x0a92,
    open_file: 0x0a9a,
    close_file: 0x0a9b,
    get_file_size: 0x0a9c,
    read_from_file: 0x0a9d,
    write_to_file: 0x0a9e,
    free_dynamic_library: 0x0aa3,
    does_file_exist: 0x0aab,
    file_exists: 0x0aab,
    repair_car: 0x0a30,
    fix_car: 0x0a30,
    load_all_streaming_models: 0x0a8c,
    is_hid_released: 0x0a8d,
    unlock_achievement: 0x0a8e,
    release_weapon_lock: 0x0a8f,
    is_hid_pressed: 0x0a90,
    read_memory: 0x0dd8,
    write_memory: 0x0dd9,
    free_memory: 0x0ac9,
    show_text_highpriority: 0x0acd,
    print_help_string: 0x0acd,
    print_string_now: 0x0acd,
    show_text_box: 0x03e5,
    print_help: 0x03e5,
    show_formatted_text_box: 0x0ace,
    show_formatted_styled_text: 0x0acf,
    show_formatted_text_lowpriority: 0x0ad0,
    show_formatted_text_highpriority: 0x0ad1,
    string_format: 0x0ad3,
    scan_string: 0x0ad4,
    test_cheat: 0x0adc,
    key_pressed: 0x0ab0,
    is_key_pressed: 0x0ab0,
    cleo_call: 0x0ab1,
    cleo_return: 0x0ab2,
    cleo_shared_var: 0x0ab4,
    write_int: 0x0af1,
    write_float: 0x0af3,
    write_string: 0x0af5,
    give_actor: 0x01b2,
    give_weapon_to_char: 0x01b2,
    set_actor_armed_weapon: 0x01b9,
    set_current_char_weapon: 0x01b9,
    give_car: 0x09e9,
    add_car_nitro: 0x09e9,
    freeze_actor: 0x04d7,
    freeze_char_position: 0x04d7,
    freeze_car: 0x0519,
    freeze_car_position: 0x0519,
    clear_actor: 0x0687,
    clear_char_tasks: 0x0687,
    clear_area: 0x0395,
    store_actor: 0x00a0,
    get_char_coordinates: 0x00a0,
    store_coords_to: 0x04c4,
    get_offset_from_char_in_world_coords: 0x04c4,
    play_sound: 0x018c,
    add_one_off_sound: 0x018c,
    set_gamespeed: 0x015d,
    set_time_scale: 0x015d,
    force_weather: 0x01b5,
    force_weather_now: 0x01b6,
    set_time_of_day: 0x00c0,
    fade: 0x016a,
    do_fade: 0x016a,
    set_wasted_busted_check: 0x0111,
    enable_text_draw: 0x03f0,
    use_text_commands: 0x03f0,
    as_actor: 0x0812,
    task_play_anim_non_interruptable: 0x0812,
    perform_animation: 0x0812,
    task_play_anim: 0x0605,
    task_play_anim_with_flags: 0x088a,
    request_animation: 0x04ed,
    has_animation_loaded: 0x04ee,
    remove_animation: 0x04ef,
    is_char_playing_anim: 0x0611,
    set_char_anim_playing_flag: 0x0612,
    get_char_anim_current_time: 0x0613,
    set_char_anim_current_time: 0x0614,
    open_sequence_task: 0x0615,
    close_sequence_task: 0x0616,
    perform_sequence_task: 0x0618,
    clear_char_tasks_immediately: 0x0792,
    is_widget_pressed: 0x0a51,
    is_widget_released: 0x0a52,
    is_button_pressed: 0x00e1,
    get_touch_point_state: 0x0de0,
    call_function: 0x0aa5,
    put_actor_in_car: 0x036a,
    warp_char_into_car: 0x036a,
    is_player_playing: 0x0256,
    does_char_exist: 0x056d,
    does_vehicle_exist: 0x056e,
    is_char_in_any_car: 0x00df,
    is_car_dead: 0x0119,
    is_char_shooting: 0x02e0,
    set_char_health: 0x0223,
    set_car_health: 0x0224,
    set_char_proofs: 0x02ab,
    set_car_proofs: 0x02ac
};
function resolveHighLevelSannyStatement(rawWork, varTypes) {
    let work = stripOuterParens(rawWork);
    const lower = work.toLowerCase();
    const strAssign = /^([sSvV]\$[A-Za-z0-9_]+|\d+@[sSvV])\s*=(?!=)\s*(.+)$/.exec(work);
    if (strAssign) {
        const lhs = strAssign[1];
        const isLong = lhs.startsWith('v') || lhs.startsWith('V') || lhs.endsWith('v') || lhs.endsWith('V');
        const isLocal = /^\d+@/.test(lhs);
        if (isLong) return {
            opcodeId: isLocal ? 0x06d2 : 0x06d1,
            body: work
        };
        return {
            opcodeId: isLocal ? 0x05aa : 0x05a9,
            body: work
        };
    }
    const varPattern = '(?:[svSV]?\\$[A-Za-z0-9_]+|\\d+@[svSV]?)';
    const multiAssign = new RegExp(`^(${varPattern}(?:\\s*,\\s*${varPattern})+)\\s*=(?!=)\\s*(.+)$`).exec(work);
    if (multiAssign) {
        const lhsList = splitCallArgs(multiAssign[1]);
        const rhs = multiAssign[2].trim();
        const rhsFirstWord = rhs.toLowerCase().split(/\s+/)[0];
        const mappedMulti = MNEMONIC_TO_OPCODE[rhsFirstWord] ?? EXTERNAL_MNEMONIC_TO_OPCODE.get(rhsFirstWord) ?? BUILTIN_MNEMONIC_TO_OPCODE.get(rhsFirstWord);
        if (mappedMulti !== undefined) {
            return {
                opcodeId: mappedMulti,
                body: `${rhs} ${lhsList.join(' ')}`
            };
        }
    }
    const numVarPat = '(?:\\$[A-Za-z0-9_]+|\\d+@)(?:\\([^)]+\\))?';
    const numOrVarPat = `-?(?:0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?)|${numVarPat}`;
    const isLocalVar = (v)=>/^\d+@/.test(v);
    const isFloatArrayVar = (v)=>/,\s*\d+f\s*\)$/i.test(v);
    const baseVarKey = (v)=>v.replace(/\([^)]+\)$/, '').toUpperCase();
    const castMatch = new RegExp(`^(${numVarPat})\\s*=#\\s*(${numVarPat})$`).exec(work);
    if (castMatch) {
        const [, lhs, rhs] = castMatch;
        const lhsLocal = isLocalVar(lhs);
        const rhsLocal = isLocalVar(rhs);
        const lhsType = isFloatArrayVar(lhs) ? 'float' : varTypes.get(baseVarKey(lhs));
        const rhsType = isFloatArrayVar(rhs) ? 'float' : varTypes.get(baseVarKey(rhs));
        const toFloat = lhsType === 'float' || rhsType === 'int';
        if (toFloat) {
            if (!lhsLocal && !rhsLocal) return {
                opcodeId: 0x008d,
                body: work
            };
            if (lhsLocal && !rhsLocal) return {
                opcodeId: 0x008f,
                body: work
            };
            if (!lhsLocal && rhsLocal) return {
                opcodeId: 0x0091,
                body: work
            };
            return {
                opcodeId: 0x0093,
                body: work
            };
        }
        if (!lhsLocal && !rhsLocal) return {
            opcodeId: 0x008c,
            body: work
        };
        if (lhsLocal && !rhsLocal) return {
            opcodeId: 0x008e,
            body: work
        };
        if (!lhsLocal && rhsLocal) return {
            opcodeId: 0x0090,
            body: work
        };
        return {
            opcodeId: 0x0092,
            body: work
        };
    }
    const frameMathMatch = new RegExp(`^(${numVarPat})\\s*(\\+=@|-=@)\\s*(${numOrVarPat})$`).exec(work);
    if (frameMathMatch) {
        const [, lhs, fop, rhs] = frameMathMatch;
        const lhsLocal = isLocalVar(lhs);
        const rhsIsVar = rhs.startsWith('$') || /^\d+@/.test(rhs);
        const rhsLocal = isLocalVar(rhs);
        if (fop === '+=@') {
            if (!rhsIsVar) return {
                opcodeId: lhsLocal ? 0x0079 : 0x0078,
                body: work
            };
            if (!lhsLocal && !rhsLocal) return {
                opcodeId: 0x007a,
                body: work
            };
            if (lhsLocal && rhsLocal) return {
                opcodeId: 0x007b,
                body: work
            };
            if (lhsLocal && !rhsLocal) return {
                opcodeId: 0x007c,
                body: work
            };
            return {
                opcodeId: 0x007d,
                body: work
            };
        } else {
            if (!rhsIsVar) return {
                opcodeId: lhsLocal ? 0x007f : 0x007e,
                body: work
            };
            if (!lhsLocal && !rhsLocal) return {
                opcodeId: 0x0080,
                body: work
            };
            if (lhsLocal && rhsLocal) return {
                opcodeId: 0x0081,
                body: work
            };
            if (lhsLocal && !rhsLocal) return {
                opcodeId: 0x0082,
                body: work
            };
            return {
                opcodeId: 0x0083,
                body: work
            };
        }
    }
    const bitCompoundMatch = new RegExp(`^(${numVarPat})\\s*(&=|\\|=|\\^=|%=|>>=|<<=)\\s*(${numOrVarPat})$`).exec(work);
    if (bitCompoundMatch) {
        const [, , bop] = bitCompoundMatch;
        if (bop === '&=') return {
            opcodeId: 0x0b17,
            body: work
        };
        if (bop === '|=') return {
            opcodeId: 0x0b18,
            body: work
        };
        if (bop === '^=') return {
            opcodeId: 0x0b19,
            body: work
        };
        if (bop === '%=') return {
            opcodeId: 0x0b1b,
            body: work
        };
        if (bop === '>>=') return {
            opcodeId: 0x0b1c,
            body: work
        };
        if (bop === '<<=') return {
            opcodeId: 0x0b1d,
            body: work
        };
    }
    const assignMatch = new RegExp(`^(${numVarPat})\\s*=(?!=)\\s*(.+)$`).exec(work);
    if (assignMatch) {
        const lhs = assignMatch[1];
        const rhs = assignMatch[2].trim();
        const rhsLower = rhs.toLowerCase();
        const isLocal = isLocalVar(lhs);
        const declaredType = isFloatArrayVar(lhs) ? 'float' : varTypes.get(baseVarKey(lhs));
        if (/^@[A-Za-z0-9_]+$/.test(rhs)) return {
            opcodeId: 0x0ac6,
            body: `${lhs} = label ${rhs} offset`
        };
        if (rhsLower.startsWith('create_car ')) return {
            opcodeId: 0x00a5,
            body: work
        };
        if (rhsLower.startsWith('create_actor_pedtype ')) return {
            opcodeId: 0x009a,
            body: work
        };
        if (/^actor\s+.+\s+car$/i.test(rhs)) return {
            opcodeId: 0x03c0,
            body: work
        };
        if (/^actor\s+.+\s+health$/i.test(rhs)) return {
            opcodeId: 0x0226,
            body: work
        };
        if (/^car\s+.+\s+health$/i.test(rhs)) return {
            opcodeId: 0x0227,
            body: work
        };
        if (/^actor\s+.+\s+z_angle$/i.test(rhs)) return {
            opcodeId: 0x0172,
            body: work
        };
        if (/^car\s+.+\s+z_angle$/i.test(rhs)) return {
            opcodeId: 0x0174,
            body: work
        };
        if (/^car\s+.+\s+speed$/i.test(rhs)) return {
            opcodeId: 0x02e3,
            body: work
        };
        if (/^player\s+.+\s+wanted_level$/i.test(rhs)) return {
            opcodeId: 0x01c0,
            body: work
        };
        if (rhsLower.startsWith('ground_z_at ')) return {
            opcodeId: 0x02ce,
            body: work
        };
        if (rhsLower.startsWith('random_float_in_ranges ')) return {
            opcodeId: 0x0208,
            body: work
        };
        if (rhsLower.startsWith('random_int_in_ranges ')) return {
            opcodeId: 0x0209,
            body: work
        };
        if (rhsLower.startsWith('read_memory ')) return {
            opcodeId: 0x0dd8,
            body: work
        };
        if (rhsLower.startsWith('allocate_memory ')) return {
            opcodeId: 0x0ac8,
            body: work
        };
        if (/^label\s+.+\s+offset$/i.test(rhs)) return {
            opcodeId: 0x0ac6,
            body: work
        };
        if (/^var\s+.+\s+offset$/i.test(rhs)) return {
            opcodeId: 0x0ac7,
            body: work
        };
        if (rhsLower.startsWith('cleo_shared_var ')) return {
            opcodeId: 0x0ab4,
            body: work
        };
        const binMatch = /^([^\s]+)\s+(\+|-|\*|\/)\s+([^\s]+)$/.exec(rhs);
        if (binMatch) {
            const [, arg1, binOp, arg2] = binMatch;
            if (arg1.toUpperCase() === lhs.toUpperCase()) {
                return resolveHighLevelSannyStatement(`${lhs} ${binOp}= ${arg2}`, varTypes);
            }
            if ((binOp === '+' || binOp === '*') && arg2.toUpperCase() === lhs.toUpperCase()) {
                return resolveHighLevelSannyStatement(`${lhs} ${binOp}= ${arg1}`, varTypes);
            }
            if (binOp === '/') return {
                opcodeId: 0x0a91,
                body: work
            };
        }
        if (/^[^\s]+\s+AND\s+[^\s]+$/i.test(rhs)) return {
            opcodeId: 0x0b10,
            body: work
        };
        if (/^[^\s]+\s+OR\s+[^\s]+$/i.test(rhs)) return {
            opcodeId: 0x0b11,
            body: work
        };
        if (/^[^\s]+\s+XOR\s+[^\s]+$/i.test(rhs)) return {
            opcodeId: 0x0b12,
            body: work
        };
        if (/^[^\s]+\s+MOD\s+[^\s]+$/i.test(rhs)) return {
            opcodeId: 0x0b14,
            body: work
        };
        if (/^[^\s]+\s+SHR\s+[^\s]+$/i.test(rhs)) return {
            opcodeId: 0x0b15,
            body: work
        };
        if (/^[^\s]+\s+SHL\s+[^\s]+$/i.test(rhs)) return {
            opcodeId: 0x0b16,
            body: work
        };
        const rhsVarMatch = new RegExp(`^(${numVarPat})$`).exec(rhs);
        if (rhsVarMatch) {
            const rhsLocal = isLocalVar(rhs);
            const isFlt = declaredType === 'float' || isFloatArrayVar(rhs) || varTypes.get(baseVarKey(rhs)) === 'float';
            if (isFlt) {
                if (!isLocal && !rhsLocal) return {
                    opcodeId: 0x0086,
                    body: work
                };
                if (isLocal && rhsLocal) return {
                    opcodeId: 0x0087,
                    body: work
                };
                if (!isLocal && rhsLocal) return {
                    opcodeId: 0x0088,
                    body: work
                };
                return {
                    opcodeId: 0x0089,
                    body: work
                };
            }
            if (!isLocal && !rhsLocal) return {
                opcodeId: 0x0084,
                body: work
            };
            if (isLocal && rhsLocal) return {
                opcodeId: 0x0085,
                body: work
            };
            if (!isLocal && rhsLocal) return {
                opcodeId: 0x008a,
                body: work
            };
            return {
                opcodeId: 0x008b,
                body: work
            };
        }
        if (/^-?\d+\.\d+$/.test(rhs) || declaredType === 'float') {
            return {
                opcodeId: isLocal ? 0x0007 : 0x0005,
                body: work
            };
        }
        if (/^-?(?:0x[0-9a-fA-F]+|\d+|true|false)$/i.test(rhs)) {
            return {
                opcodeId: isLocal ? 0x0006 : 0x0004,
                body: work
            };
        }
    }
    if (/^cleo_shared_var\s+.+\s*=\s*.+$/i.test(work)) return {
        opcodeId: 0x0ab3,
        body: work
    };
    if (/^player\s+.+\s+money\s*\+=\s*.+$/i.test(work)) return {
        opcodeId: 0x0109,
        body: work
    };
    if (/^actor\s+.+\s+armour\s*\+=\s*.+$/i.test(work)) return {
        opcodeId: 0x035f,
        body: work
    };
    const compoundMatch = new RegExp(`^(${numVarPat})\\s*(\\+=|-=|\\*=|\\/=)\\s*(${numOrVarPat})$`).exec(work);
    if (compoundMatch) {
        const [, lhs, op, valStr] = compoundMatch;
        const isLocal = isLocalVar(lhs);
        const rhsIsVar = valStr.startsWith('$') || /^\d+@/.test(valStr);
        if (rhsIsVar) {
            const rhsLocal = isLocalVar(valStr);
            const isFloat = isFloatArrayVar(lhs) || isFloatArrayVar(valStr) || varTypes.get(baseVarKey(lhs)) === 'float' || varTypes.get(baseVarKey(valStr)) === 'float';
            if (op === '+=') {
                if (!isLocal && !rhsLocal) return {
                    opcodeId: isFloat ? 0x0059 : 0x0058,
                    body: work
                };
                if (isLocal && rhsLocal) return {
                    opcodeId: isFloat ? 0x005b : 0x005a,
                    body: work
                };
                if (isLocal && !rhsLocal) return {
                    opcodeId: isFloat ? 0x005d : 0x005c,
                    body: work
                };
                return {
                    opcodeId: isFloat ? 0x005f : 0x005e,
                    body: work
                };
            }
            if (op === '-=') {
                if (!isLocal && !rhsLocal) return {
                    opcodeId: isFloat ? 0x0061 : 0x0060,
                    body: work
                };
                if (isLocal && rhsLocal) return {
                    opcodeId: isFloat ? 0x0063 : 0x0062,
                    body: work
                };
                if (isLocal && !rhsLocal) return {
                    opcodeId: isFloat ? 0x0065 : 0x0064,
                    body: work
                };
                return {
                    opcodeId: isFloat ? 0x0067 : 0x0066,
                    body: work
                };
            }
            if (op === '*=') {
                if (!isLocal && !rhsLocal) return {
                    opcodeId: isFloat ? 0x0069 : 0x0068,
                    body: work
                };
                if (isLocal && rhsLocal) return {
                    opcodeId: isFloat ? 0x006b : 0x006a,
                    body: work
                };
                if (!isLocal && rhsLocal) return {
                    opcodeId: isFloat ? 0x006d : 0x006c,
                    body: work
                };
                return {
                    opcodeId: isFloat ? 0x006f : 0x006e,
                    body: work
                };
            }
            if (op === '/=') {
                if (!isLocal && !rhsLocal) return {
                    opcodeId: isFloat ? 0x0071 : 0x0070,
                    body: work
                };
                if (isLocal && rhsLocal) return {
                    opcodeId: isFloat ? 0x0073 : 0x0072,
                    body: work
                };
                if (!isLocal && rhsLocal) return {
                    opcodeId: isFloat ? 0x0075 : 0x0074,
                    body: work
                };
                return {
                    opcodeId: isFloat ? 0x0077 : 0x0076,
                    body: work
                };
            }
        } else {
            const isFloat = valStr.includes('.') || isFloatArrayVar(lhs) || varTypes.get(baseVarKey(lhs)) === 'float';
            if (op === '+=') return {
                opcodeId: isLocal ? isFloat ? 0x000b : 0x000a : isFloat ? 0x0009 : 0x0008,
                body: work
            };
            if (op === '-=') return {
                opcodeId: isLocal ? isFloat ? 0x000f : 0x000e : isFloat ? 0x000d : 0x000c,
                body: work
            };
            if (op === '*=') return {
                opcodeId: isLocal ? isFloat ? 0x0013 : 0x0012 : isFloat ? 0x0011 : 0x0010,
                body: work
            };
            if (op === '/=') return {
                opcodeId: isLocal ? isFloat ? 0x0017 : 0x0016 : isFloat ? 0x0015 : 0x0014,
                body: work
            };
        }
    }
    const strCmpMatch = /^([sSvV]\$[A-Za-z0-9_]+|\d+@[sSvV])\s*(==|!=|<>)\s*(.+)$/.exec(work);
    if (strCmpMatch) {
        const [, lhs, sop, rhs] = strCmpMatch;
        const isLong = lhs.startsWith('v') || lhs.startsWith('V') || lhs.endsWith('v') || lhs.endsWith('V');
        const isLocal = /^\d+@/.test(lhs);
        const negated = sop !== '==';
        const opcodeId = isLong ? isLocal ? 0x08fa : 0x08f9 : isLocal ? 0x05ae : 0x05ad;
        return {
            opcodeId,
            body: `${lhs} == ${rhs.trim()}`,
            negated
        };
    }
    const cmpMatch = new RegExp(`^(${numVarPat})\\s*(>=|<=|<>|!=|==|>|<)\\s*(${numOrVarPat})$`).exec(work);
    if (cmpMatch) {
        const [, lhs, op, rhs] = cmpMatch;
        const isLocal = isLocalVar(lhs);
        const rhsIsVar = rhs.startsWith('$') || /^\d+@/.test(rhs);
        const rhsIsLocal = isLocalVar(rhs);
        const isFloat = rhs.includes('.') || isFloatArrayVar(lhs) || rhsIsVar && isFloatArrayVar(rhs) || varTypes.get(baseVarKey(lhs)) === 'float' || rhsIsVar && varTypes.get(baseVarKey(rhs)) === 'float';
        const pickGt = (aLoc, bIsVar, bLoc, flt)=>{
            if (!bIsVar) return aLoc ? flt ? 0x0021 : 0x0019 : flt ? 0x0020 : 0x0018;
            if (!aLoc && !bLoc) return flt ? 0x0024 : 0x001c;
            if (aLoc && bLoc) return flt ? 0x0025 : 0x001d;
            if (!aLoc && bLoc) return flt ? 0x0026 : 0x001e;
            return flt ? 0x0027 : 0x001f;
        };
        const pickGe = (aLoc, bIsVar, bLoc, flt)=>{
            if (!bIsVar) return aLoc ? flt ? 0x0031 : 0x0029 : flt ? 0x0030 : 0x0028;
            if (!aLoc && !bLoc) return flt ? 0x0034 : 0x002c;
            if (aLoc && bLoc) return flt ? 0x0035 : 0x002d;
            if (!aLoc && bLoc) return flt ? 0x0036 : 0x002e;
            return flt ? 0x0037 : 0x002f;
        };
        const pickEq = ()=>{
            const eqBody = `${lhs} == ${rhs}`;
            if (!rhsIsVar) return {
                opcodeId: isLocal ? isFloat ? 0x0043 : 0x0039 : isFloat ? 0x0042 : 0x0038,
                bodyNorm: eqBody
            };
            if (!isLocal && !rhsIsLocal) return {
                opcodeId: isFloat ? 0x0044 : 0x003a,
                bodyNorm: eqBody
            };
            if (isLocal && rhsIsLocal) return {
                opcodeId: isFloat ? 0x0045 : 0x003b,
                bodyNorm: eqBody
            };
            if (!isLocal && rhsIsLocal) return {
                opcodeId: isFloat ? 0x0046 : 0x003c,
                bodyNorm: eqBody
            };
            return {
                opcodeId: isFloat ? 0x0046 : 0x003c,
                bodyNorm: `${rhs} == ${lhs}`
            };
        };
        if (op === '>') return {
            opcodeId: pickGt(isLocal, rhsIsVar, rhsIsLocal, isFloat),
            body: work
        };
        if (op === '<=') return {
            opcodeId: pickGt(isLocal, rhsIsVar, rhsIsLocal, isFloat),
            body: `${lhs} > ${rhs}`,
            negated: true
        };
        if (op === '>=') return {
            opcodeId: pickGe(isLocal, rhsIsVar, rhsIsLocal, isFloat),
            body: work
        };
        if (op === '<') return {
            opcodeId: pickGe(isLocal, rhsIsVar, rhsIsLocal, isFloat),
            body: `${lhs} >= ${rhs}`,
            negated: true
        };
        if (op === '==') {
            const eq = pickEq();
            return {
                opcodeId: eq.opcodeId,
                body: eq.bodyNorm
            };
        }
        if (op === '!=' || op === '<>') {
            const eq = pickEq();
            return {
                opcodeId: eq.opcodeId,
                body: eq.bodyNorm,
                negated: true
            };
        }
    }
    if (/^return_true$/i.test(work)) return {
        opcodeId: 0x0485,
        body: work
    };
    if (/^return_false$/i.test(work)) return {
        opcodeId: 0x059a,
        body: work
    };
    if (/^set_actor\s+.+\s+immunities\s+/i.test(work)) return {
        opcodeId: 0x02ab,
        body: work
    };
    if (/^set_actor\s+.+\s+z_angle_to\s+/i.test(work)) return {
        opcodeId: 0x0173,
        body: work
    };
    if (/^set_actor\s+.+\s+health_to\s+/i.test(work)) return {
        opcodeId: 0x0223,
        body: work
    };
    if (/^set_car\s+.+\s+immunities\s+/i.test(work)) return {
        opcodeId: 0x02ac,
        body: work
    };
    if (/^set_car\s+.+\s+z_angle_to\s+/i.test(work)) return {
        opcodeId: 0x0175,
        body: work
    };
    if (/^set_car\s+.+\s+health_to\s+/i.test(work)) return {
        opcodeId: 0x0224,
        body: work
    };
    if (/^set_car\s+.+\s+max_speed_to\s+/i.test(work)) return {
        opcodeId: 0x00ad,
        body: work
    };
    if (/^set_car\s+.+\s+strong\s+/i.test(work)) return {
        opcodeId: 0x03ab,
        body: work
    };
    if (/^set_car\s+.+\s+forward_speed\s+/i.test(work)) return {
        opcodeId: 0x04ba,
        body: work
    };
    if (/^set_player\s+.+\s+can_move\s+/i.test(work)) return {
        opcodeId: 0x01b4,
        body: work
    };
    if (/^set_player\s+.+\s+wanted_level_to\s+/i.test(work)) return {
        opcodeId: 0x010d,
        body: work
    };
    if (/^set_player\s+.+\s+min_wanted_level_to\s+/i.test(work)) return {
        opcodeId: 0x010e,
        body: work
    };
    if (/^player\s+.+\s+defined$/i.test(work)) return {
        opcodeId: 0x0256,
        body: work
    };
    if (/^player\s+.+\s+money\s*>\s*.+$/i.test(work)) return {
        opcodeId: 0x010a,
        body: work
    };
    if (/^actor\s+.+\s+defined$/i.test(work)) return {
        opcodeId: 0x056d,
        body: work
    };
    if (/^car\s+.+\s+defined$/i.test(work)) return {
        opcodeId: 0x056e,
        body: work
    };
    if (/^actor\s+.+\s+driving$/i.test(work)) return {
        opcodeId: 0x00df,
        body: work
    };
    if (/^car\s+.+\s+wrecked$/i.test(work)) return {
        opcodeId: 0x0119,
        body: work
    };
    if (/^car\s+.+\s+drive_to\s+/i.test(work)) return {
        opcodeId: 0x00a7,
        body: work
    };
    if (/^touch_point\s+.+\s+pressed$/i.test(work)) return {
        opcodeId: 0x0de0,
        body: work
    };
    if (/^widget\s+.+\s+pressed$/i.test(work)) return {
        opcodeId: 0x0a51,
        body: work
    };
    if (/^widget\s+.+\s+released$/i.test(work)) return {
        opcodeId: 0x0a52,
        body: work
    };
    if (/^model\s+.+\s+available$/i.test(work) || /^model_available\s+/i.test(work)) {
        return {
            opcodeId: 0x0248,
            body: work
        };
    }
    const callParen = /^([A-Za-z_][A-Za-z0-9_]*)\((.*)\)$/.exec(work);
    if (callParen) {
        const fnName = callParen[1].toLowerCase();
        const fnArgs = splitCallArgs(callParen[2]).join(' ');
        const mappedParen = MNEMONIC_TO_OPCODE[fnName] ?? EXTERNAL_MNEMONIC_TO_OPCODE.get(fnName) ?? BUILTIN_MNEMONIC_TO_OPCODE.get(fnName);
        if (mappedParen !== undefined) {
            return {
                opcodeId: mappedParen,
                body: `${fnName} ${fnArgs}`.trim()
            };
        }
    }
    const firstWord = lower.split(/\s+/)[0];
    const mappedId = MNEMONIC_TO_OPCODE[firstWord] ?? EXTERNAL_MNEMONIC_TO_OPCODE.get(firstWord) ?? BUILTIN_MNEMONIC_TO_OPCODE.get(firstWord);
    if (mappedId !== undefined) {
        return {
            opcodeId: mappedId,
            body: work
        };
    }
    if (assignMatch) {
        const rhsWords = assignMatch[2].trim().toLowerCase().split(/\s+/);
        const rhsMnemonic = MNEMONIC_TO_OPCODE[rhsWords[0]] ?? EXTERNAL_MNEMONIC_TO_OPCODE.get(rhsWords[0]) ?? BUILTIN_MNEMONIC_TO_OPCODE.get(rhsWords[0]);
        if (rhsMnemonic !== undefined) {
            return {
                opcodeId: rhsMnemonic,
                body: work
            };
        }
    }
    return undefined;
}
function tokenizeArgs(input) {
    const tokens = [];
    let i = 0;
    const len = input.length;
    while(i < len){
        const ch = input[i];
        if (ch === ' ' || ch === '\t' || ch === ',') {
            i++;
            continue;
        }
        if (ch === "'") {
            let j = i + 1;
            while(j < len && input[j] !== "'")j++;
            if (j >= len) {
                return {
                    tokens,
                    error: "Cadena de texto sin comilla de cierre (')"
                };
            }
            const strVal = input.slice(i + 1, j);
            tokens.push({
                kind: 'shortstr',
                raw: input.slice(i, j + 1),
                value: strVal
            });
            i = j + 1;
            continue;
        }
        if (ch === '"') {
            let j = i + 1;
            while(j < len && input[j] !== '"')j++;
            if (j >= len) {
                return {
                    tokens,
                    error: 'Cadena de texto sin comilla de cierre (")'
                };
            }
            const strVal = input.slice(i + 1, j);
            tokens.push({
                kind: 'str',
                raw: input.slice(i, j + 1),
                value: strVal
            });
            i = j + 1;
            continue;
        }
        if (ch === '=' || ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '>' || ch === '<' || ch === '&' || ch === '|' || ch === '^' || ch === '%' || ch === '!' && input[i + 1] === '=') {
            const three = input.slice(i, i + 3);
            const two = input.slice(i, i + 2);
            if (ch === '-' && i + 1 < len && /[0-9]/.test(input[i + 1])) {} else if (three === '+=@' || three === '-=@' || three === '>>=' || three === '<<=') {
                tokens.push({
                    kind: 'op',
                    raw: three,
                    value: three
                });
                i += 3;
                continue;
            } else if (two === '=#') {
                tokens.push({
                    kind: 'op',
                    raw: two,
                    value: two
                });
                i += 2;
                continue;
            } else if (two === '+=' || two === '-=' || two === '*=' || two === '/=' || two === '&=' || two === '|=' || two === '^=' || two === '%=' || two === '==' || two === '>=' || two === '<=' || two === '!=' || two === '<>') {
                tokens.push({
                    kind: 'op',
                    raw: two,
                    value: two
                });
                i += 2;
                continue;
            } else {
                tokens.push({
                    kind: 'op',
                    raw: ch,
                    value: ch
                });
                i++;
                continue;
            }
        }
        let j = i;
        let parenDepth = 0;
        while(j < len){
            const c = input[j];
            if (c === '(') parenDepth++;
            else if (c === ')' && parenDepth > 0) parenDepth--;
            else if (parenDepth === 0 && ' \t,=<>+*/!&|^%'.includes(c)) break;
            j++;
        }
        const word = input.slice(i, j);
        i = j;
        const arrMatch = /^(\d+@|\$[A-Za-z0-9_]+)\(\s*(\d+@|\$[A-Za-z0-9_]+)\s*,\s*(\d+)([iIfFsSvV])\s*\)$/.exec(word);
        if (arrMatch) {
            const baseRaw = arrMatch[1];
            const baseIsLocal = baseRaw.endsWith('@');
            const baseNameOrIdx = baseIsLocal ? parseInt(baseRaw.slice(0, -1), 10) : baseRaw.toUpperCase();
            const idxRaw = arrMatch[2];
            const indexVar = idxRaw.endsWith('@') ? idxRaw.toLowerCase() : idxRaw.toUpperCase();
            const size = parseInt(arrMatch[3], 10);
            const elemType = arrMatch[4].toLowerCase();
            if (size < 1 || size > 255) {
                return {
                    tokens,
                    error: `Tamaño de arreglo SCM fuera de rango (1..255): '${word}'`
                };
            }
            tokens.push({
                kind: baseIsLocal ? 'lvararray' : 'vararray',
                raw: word,
                value: word,
                arrayMeta: {
                    baseIsLocal,
                    baseNameOrIdx,
                    indexVar,
                    size,
                    elemType
                }
            });
        } else if (/^[sS]\$[A-Za-z0-9_]+$/.test(word)) {
            tokens.push({
                kind: 'svar',
                raw: word,
                value: word.toUpperCase()
            });
        } else if (/^[vV]\$[A-Za-z0-9_]+$/.test(word)) {
            tokens.push({
                kind: 'vvar',
                raw: word,
                value: word.toUpperCase()
            });
        } else if (/^\d+@[sS]$/.test(word)) {
            tokens.push({
                kind: 'slvar',
                raw: word,
                value: parseInt(word.slice(0, -2), 10)
            });
        } else if (/^\d+@[vV]$/.test(word)) {
            tokens.push({
                kind: 'vlvar',
                raw: word,
                value: parseInt(word.slice(0, -2), 10)
            });
        } else if (word.startsWith('$')) {
            if (word.length < 2) return {
                tokens,
                error: 'Nombre de variable global ($) vacío'
            };
            tokens.push({
                kind: 'var',
                raw: word,
                value: word.toUpperCase()
            });
        } else if (/^\d+@$/.test(word)) {
            const idx = parseInt(word.slice(0, -1), 10);
            tokens.push({
                kind: 'lvar',
                raw: word,
                value: idx
            });
        } else if (word.startsWith('#')) {
            if (word.length < 2) return {
                tokens,
                error: 'Constante de modelo (#) vacía'
            };
            tokens.push({
                kind: 'model',
                raw: word,
                value: word.toUpperCase()
            });
        } else if (word.startsWith('@')) {
            if (word.length < 2) return {
                tokens,
                error: 'Referencia de etiqueta (@) vacía'
            };
            tokens.push({
                kind: 'labelref',
                raw: word,
                value: word.slice(1).toUpperCase()
            });
        } else if (/^-?\d+\.\d+$/.test(word)) {
            tokens.push({
                kind: 'float',
                raw: word,
                value: parseFloat(word)
            });
        } else if (/^-?0x[0-9a-fA-F]+$/.test(word)) {
            tokens.push({
                kind: 'int',
                raw: word,
                value: parseInt(word, 16)
            });
        } else if (/^-?\d+$/.test(word)) {
            tokens.push({
                kind: 'int',
                raw: word,
                value: parseInt(word, 10)
            });
        } else if (/^true$/i.test(word)) {
            tokens.push({
                kind: 'int',
                raw: word,
                value: 1
            });
        } else if (/^false$/i.test(word)) {
            tokens.push({
                kind: 'int',
                raw: word,
                value: 0
            });
        } else {
            tokens.push({
                kind: 'ident',
                raw: word,
                value: word
            });
        }
    }
    return {
        tokens
    };
}
function extractOperands(def, tokens, lineNum) {
    if (!def) {
        const ops = [];
        for (const t of tokens){
            if (t.kind === 'op' || t.kind === 'ident') continue;
            ops.push({
                token: t,
                expectedType: 'any'
            });
        }
        return {
            operands: ops
        };
    }
    if (def.id === 0x00d6) {
        const idents = tokens.filter((t)=>t.kind === 'ident').map((t)=>t.raw.toLowerCase());
        const vals = tokens.filter((t)=>t.kind !== 'ident' && t.kind !== 'op');
        if (vals.length === 0 && idents.includes('if')) {
            const modeVal = idents.includes('or') ? 21 : 0;
            return {
                operands: [
                    {
                        token: {
                            kind: 'int',
                            raw: String(modeVal),
                            value: modeVal
                        },
                        expectedType: 'int'
                    }
                ]
            };
        }
    }
    const tplParts = def.template.split(/\s+/);
    const slotValues = new Map();
    const templateLiterals = new Set();
    const templateSlotOrder = [];
    for (const part of tplParts){
        if (part.startsWith('{') && part.endsWith('}')) {
            templateSlotOrder.push(part.slice(1, -1));
        } else {
            templateLiterals.add(part.toLowerCase());
        }
    }
    let hasAssignOp = false;
    const valueTokens = [];
    const identTokens = [];
    for (const t of tokens){
        if (t.kind === 'op') {
            if (t.raw === '=') hasAssignOp = true;
            if (!templateLiterals.has(t.raw.toLowerCase()) && t.raw !== '=' && !def.isSbl) {
                return {
                    error: `Operador inesperado '${t.raw}' en opcode ${def.hex}`
                };
            }
            continue;
        }
        if (t.kind === 'ident') {
            identTokens.push(t);
            continue;
        }
        valueTokens.push(t);
    }
    if (!def.vararg && valueTokens.length !== def.scmParams.length) {
        const suspicious = identTokens.find((it)=>{
            const low = it.raw.toLowerCase();
            return !templateLiterals.has(low) && low !== def.name.toLowerCase() && !MNEMONIC_TO_OPCODE[low];
        });
        if (valueTokens.length < def.scmParams.length && suspicious) {
            return {
                error: `Opcode ${def.hex} (${def.name}) espera ${def.scmParams.length} parámetro(s); revisa '${suspicious.raw}' (¿falta #, $, @ o comillas?)`
            };
        }
        return {
            error: `Opcode ${def.hex} (${def.name}) espera ${def.scmParams.length} parámetro(s), recibió ${valueTokens.length}`
        };
    }
    if (def.vararg && valueTokens.length < def.scmParams.length) {
        return {
            error: `Opcode ${def.hex} (${def.name}) espera al menos ${def.scmParams.length} parámetro(s), recibió ${valueTokens.length}`
        };
    }
    if ((def.isSbl || def.template.includes('=')) && !hasAssignOp) {
        const orderedDirect = [];
        for(let i = 0; i < def.scmParams.length; i++){
            orderedDirect.push({
                token: valueTokens[i],
                expectedType: def.scmParams[i].type
            });
        }
        if (def.vararg && valueTokens.length > def.scmParams.length) {
            for(let i = def.scmParams.length; i < valueTokens.length; i++){
                orderedDirect.push({
                    token: valueTokens[i],
                    expectedType: 'any'
                });
            }
        }
        return {
            operands: orderedDirect
        };
    }
    for(let i = 0; i < templateSlotOrder.length && i < valueTokens.length; i++){
        slotValues.set(templateSlotOrder[i], valueTokens[i]);
    }
    const ordered = [];
    for (const sp of def.scmParams){
        const tok = slotValues.get(sp.name);
        if (!tok) {
            return {
                error: `Falta el parámetro '${sp.name}' en opcode ${def.hex} (línea ${lineNum})`
            };
        }
        ordered.push({
            token: tok,
            expectedType: sp.type
        });
    }
    if (def.vararg && valueTokens.length > def.scmParams.length) {
        for(let i = def.scmParams.length; i < valueTokens.length; i++){
            ordered.push({
                token: valueTokens[i],
                expectedType: 'any'
            });
        }
    }
    return {
        operands: ordered
    };
}
class ByteWriter {
    buf = [];
    get length() {
        return this.buf.length;
    }
    writeU8(v) {
        this.buf.push(v & 0xff);
    }
    writeI8(v) {
        this.buf.push(v & 0xff);
    }
    writeU16LE(v) {
        this.buf.push(v & 0xff, v >> 8 & 0xff);
    }
    writeI16LE(v) {
        this.buf.push(v & 0xff, v >> 8 & 0xff);
    }
    writeI32LE(v) {
        this.buf.push(v & 0xff, v >> 8 & 0xff, v >> 16 & 0xff, v >> 24 & 0xff);
    }
    writeF32LE(v) {
        const ab = new ArrayBuffer(4);
        new DataView(ab).setFloat32(0, v, true);
        const bytes = new Uint8Array(ab);
        this.buf.push(bytes[0], bytes[1], bytes[2], bytes[3]);
    }
    writeBytes(arr) {
        for(let i = 0; i < arr.length; i++)this.buf.push(arr[i] & 0xff);
    }
    toUint8Array() {
        return new Uint8Array(this.buf);
    }
}
class GlobalAllocator {
    map = new Map();
    nextOffset = 0x1028;
    constructor(){
        for (const [k, v] of Object.entries(BUILTIN_GLOBALS)){
            this.map.set(k, v);
        }
    }
    resolve(name, slots = 1) {
        const upper = name.toUpperCase();
        const existing = this.map.get(upper);
        if (existing !== undefined) return existing;
        const numMatch = /^(?:[SV])?\$(\d+)$/.exec(upper);
        if (numMatch) {
            return parseInt(numMatch[1], 10) * 4;
        }
        const off = this.nextOffset;
        this.nextOffset += slots * 4;
        this.map.set(upper, off);
        return off;
    }
}
function measureOperandBytes(token, expectedType) {
    switch(token.kind){
        case 'var':
        case 'svar':
        case 'vvar':
            return {
                size: 3
            };
        case 'lvar':
        case 'slvar':
        case 'vlvar':
            {
                const idx = token.value;
                if (idx < 0 || idx > 63) {
                    return {
                        size: 0,
                        error: `Variable local fuera de rango (${token.raw}, permitido 0@..63@)`
                    };
                }
                return {
                    size: 3
                };
            }
        case 'vararray':
        case 'lvararray':
            {
                const meta = token.arrayMeta;
                if (meta.baseIsLocal && (meta.baseNameOrIdx < 0 || meta.baseNameOrIdx > 63)) {
                    return {
                        size: 0,
                        error: `Arreglo local fuera de rango (${token.raw})`
                    };
                }
                return {
                    size: 7
                };
            }
        case 'labelref':
            {
                if (expectedType !== 'label' && expectedType !== 'any') {
                    return {
                        size: 0,
                        error: `No se esperaba etiqueta '${token.raw}' en parámetro de tipo ${expectedType}`
                    };
                }
                return {
                    size: 5
                };
            }
        case 'model':
            {
                const rawModel = token.value;
                const numericModel = /^#(\d+)$/.exec(rawModel);
                const modelId = numericModel ? parseInt(numericModel[1], 10) : MODEL_IDS[rawModel];
                if (modelId === undefined) {
                    return {
                        size: 0,
                        error: `Modelo GTA SA desconocido: ${token.raw}`
                    };
                }
                return {
                    size: 3
                };
            }
        case 'int':
            {
                const v = token.value;
                if (expectedType === 'float') return {
                    size: 5
                };
                if (v >= -128 && v <= 127) return {
                    size: 2
                };
                if (v >= -32768 && v <= 32767) return {
                    size: 3
                };
                return {
                    size: 5
                };
            }
        case 'float':
            {
                if (expectedType === 'int') {
                    return {
                        size: 0,
                        error: `Se esperaba entero, se recibió decimal '${token.raw}'`
                    };
                }
                return {
                    size: 5
                };
            }
        case 'shortstr':
            {
                const s = token.value;
                if (s.length <= 7 && expectedType !== 'str') return {
                    size: 9
                };
                if (s.length > 255) return {
                    size: 0,
                    error: 'Cadena demasiado larga (máximo 255 caracteres)'
                };
                return {
                    size: 2 + s.length
                };
            }
        case 'str':
            {
                const s = token.value;
                if (s.length > 255) return {
                    size: 0,
                    error: 'Cadena demasiado larga (máximo 255 caracteres)'
                };
                return {
                    size: 2 + s.length
                };
            }
        default:
            return {
                size: 0,
                error: `Token inválido: ${token.raw}`
            };
    }
}
function isVariableKind(kind) {
    return kind === 'var' || kind === 'lvar' || kind === 'svar' || kind === 'slvar' || kind === 'vvar' || kind === 'vlvar' || kind === 'vararray' || kind === 'lvararray';
}
function validateTypeCompatibility(token, expectedType) {
    if (expectedType === 'any') return undefined;
    if (isVariableKind(token.kind)) return undefined;
    if (expectedType === 'var') return `Se esperaba una variable ($VAR o 0@), se recibió '${token.raw}'`;
    if (expectedType === 'label' && token.kind !== 'labelref') {
        return `Se esperaba una etiqueta (@ETIQUETA), se recibió '${token.raw}'`;
    }
    if (expectedType === 'model' && token.kind !== 'model' && token.kind !== 'int') {
        return `Se esperaba un modelo (#INFERNUS o ID), se recibió '${token.raw}'`;
    }
    if (expectedType === 'shortstr' && token.kind !== 'shortstr' && token.kind !== 'str') {
        return `Se esperaba una cadena ('NOMBRE'), se recibió '${token.raw}'`;
    }
    if (expectedType === 'str' && token.kind !== 'str' && token.kind !== 'shortstr') {
        return `Se esperaba texto entre comillas, se recibió '${token.raw}'`;
    }
    if (expectedType === 'int' && token.kind !== 'int') {
        return `Se esperaba un número entero, se recibió '${token.raw}'`;
    }
    if (expectedType === 'float' && token.kind !== 'float' && token.kind !== 'int') {
        return `Se esperaba un número decimal o entero, se recibió '${token.raw}'`;
    }
    return undefined;
}
function encodeOperand(writer, token, expectedType, labels, globals) {
    switch(token.kind){
        case 'var':
            {
                writer.writeU8(0x02);
                writer.writeU16LE(globals.resolve(token.value));
                break;
            }
        case 'lvar':
            {
                writer.writeU8(0x03);
                writer.writeU16LE(token.value);
                break;
            }
        case 'svar':
            {
                writer.writeU8(0x0a);
                writer.writeU16LE(globals.resolve(token.value, 2));
                break;
            }
        case 'slvar':
            {
                writer.writeU8(0x0b);
                writer.writeU16LE(token.value);
                break;
            }
        case 'vvar':
            {
                writer.writeU8(0x10);
                writer.writeU16LE(globals.resolve(token.value, 4));
                break;
            }
        case 'vlvar':
            {
                writer.writeU8(0x11);
                writer.writeU16LE(token.value);
                break;
            }
        case 'vararray':
        case 'lvararray':
            {
                const meta = token.arrayMeta;
                const slotsPerElem = meta.elemType === 'v' ? 4 : meta.elemType === 's' ? 2 : 1;
                const baseOff = meta.baseIsLocal ? meta.baseNameOrIdx : globals.resolve(meta.baseNameOrIdx, meta.size * slotsPerElem);
                const idxIsGlobal = meta.indexVar.startsWith('$');
                const idxOff = idxIsGlobal ? globals.resolve(meta.indexVar) : parseInt(meta.indexVar.slice(0, -1), 10);
                const typeCode = meta.elemType === 'f' ? 1 : meta.elemType === 's' ? 2 : meta.elemType === 'v' ? 3 : 0;
                const flags = typeCode | (idxIsGlobal ? 0x80 : 0x00);
                writer.writeU8(meta.baseIsLocal ? 0x08 : 0x07);
                writer.writeU16LE(baseOff);
                writer.writeU16LE(idxOff);
                writer.writeU8(meta.size);
                writer.writeU8(flags);
                break;
            }
        case 'labelref':
            {
                const targetOffset = labels.get(token.value) ?? 0;
                writer.writeU8(0x01);
                writer.writeI32LE(-targetOffset);
                break;
            }
        case 'model':
            {
                const rawModel = token.value;
                const numericModel = /^#(\d+)$/.exec(rawModel);
                const modelId = numericModel ? parseInt(numericModel[1], 10) : MODEL_IDS[rawModel];
                writer.writeU8(0x05);
                writer.writeI16LE(modelId);
                break;
            }
        case 'int':
            {
                const v = token.value;
                if (expectedType === 'float') {
                    writer.writeU8(0x06);
                    writer.writeF32LE(v);
                } else if (v >= -128 && v <= 127) {
                    writer.writeU8(0x04);
                    writer.writeI8(v);
                } else if (v >= -32768 && v <= 32767) {
                    writer.writeU8(0x05);
                    writer.writeI16LE(v);
                } else {
                    writer.writeU8(0x01);
                    writer.writeI32LE(v);
                }
                break;
            }
        case 'float':
            {
                writer.writeU8(0x06);
                writer.writeF32LE(token.value);
                break;
            }
        case 'shortstr':
            {
                const s = token.value;
                if (s.length <= 7 && expectedType !== 'str') {
                    writer.writeU8(0x09);
                    for(let i = 0; i < 8; i++){
                        writer.writeU8(i < s.length ? s.charCodeAt(i) & 0xff : 0);
                    }
                } else {
                    writer.writeU8(0x0e);
                    writer.writeU8(s.length);
                    for(let i = 0; i < s.length; i++){
                        writer.writeU8(s.charCodeAt(i) & 0xff);
                    }
                }
                break;
            }
        case 'str':
            {
                const s = token.value;
                writer.writeU8(0x0e);
                writer.writeU8(s.length);
                for(let i = 0; i < s.length; i++){
                    writer.writeU8(s.charCodeAt(i) & 0xff);
                }
                break;
            }
    }
}
function compileCleoScript(source, fallbackFormat = 'csa') {
    const startMs = performance.now();
    const lines = source.split(/\r?\n/);
    const errors = [];
    const warnings = [];
    const { lowered, detectedFormat, hasCleoDirective, varTypes } = preprocessAndExpandBlocks(lines, errors);
    const finalFormat = detectedFormat ?? fallbackFormat;
    const labels = new Map();
    const labelUsages = [];
    const instructions = [];
    let currentOffset = 0;
    for (const item of lowered){
        const lineNum = item.lineNum;
        const clean = item.text;
        if (item.rawHex) {
            instructions.push({
                line: lineNum,
                opcodeRaw: 0,
                opcodeId: 0,
                operands: [],
                byteOffset: currentOffset,
                byteSize: item.rawHex.length,
                isVararg: false,
                rawHex: item.rawHex
            });
            currentOffset += item.rawHex.length;
            continue;
        }
        if (clean.startsWith(':')) {
            const labelName = clean.slice(1).trim().toUpperCase();
            if (!/^[A-Z0-9_]+$/.test(labelName)) {
                errors.push({
                    line: lineNum,
                    message: `Nombre de etiqueta inválido '${clean}'. Usa solo letras, números y guiones bajos.`,
                    codeLine: clean
                });
                continue;
            }
            if (labels.has(labelName)) {
                errors.push({
                    line: lineNum,
                    message: `Etiqueta duplicada ':${labelName}'.`,
                    codeLine: clean
                });
                continue;
            }
            labels.set(labelName, currentOffset);
            continue;
        }
        let work = clean;
        let negated = false;
        if (/^not\s+/i.test(work)) {
            negated = true;
            work = work.replace(/^not\s+/i, '').trim();
        }
        let baseOpId;
        let isHighBit = false;
        let opHex;
        let body;
        let sannyNegated = false;
        const opMatch = /^([0-9a-fA-F]{4})\s*:\s*(.*)$/.exec(work);
        if (opMatch) {
            opHex = opMatch[1].toUpperCase();
            const parsedOpId = parseInt(opHex, 16);
            isHighBit = (parsedOpId & 0x8000) !== 0;
            baseOpId = parsedOpId & 0x7fff;
            body = opMatch[2].trim();
        } else {
            const sanny = resolveHighLevelSannyStatement(work, item.scopeVarTypes ?? varTypes);
            if (!sanny) {
                errors.push({
                    line: lineNum,
                    message: `Instrucción CLEO no reconocida '${work}'. Usa XXXX: opcode o sintaxis Sanny Builder válida.`,
                    codeLine: clean
                });
                continue;
            }
            baseOpId = sanny.opcodeId;
            opHex = baseOpId.toString(16).toUpperCase().padStart(4, '0');
            body = sanny.body;
            sannyNegated = Boolean(sanny.negated);
        }
        const finalNegated = negated !== sannyNegated;
        const finalRawOpcode = finalNegated || isHighBit ? baseOpId | 0x8000 : baseOpId;
        const def = resolveOpcodeDef(baseOpId);
        const tokRes = tokenizeArgs(body);
        if (tokRes.error) {
            errors.push({
                line: lineNum,
                message: tokRes.error,
                codeLine: clean
            });
            continue;
        }
        if (!def && tokRes.tokens.length === 0 && body.length > 0) {
            errors.push({
                line: lineNum,
                message: `No se pudo interpretar la instrucción para opcode ${opHex}.`,
                codeLine: clean
            });
            continue;
        }
        const ext = extractOperands(def, tokRes.tokens, lineNum);
        if (ext.error || !ext.operands) {
            errors.push({
                line: lineNum,
                message: ext.error || `Error en opcode ${opHex}`,
                codeLine: clean
            });
            continue;
        }
        let instSize = 2;
        let operandErr = false;
        for (const op of ext.operands){
            const compatErr = validateTypeCompatibility(op.token, op.expectedType);
            if (compatErr) {
                errors.push({
                    line: lineNum,
                    message: compatErr,
                    codeLine: clean
                });
                operandErr = true;
                break;
            }
            const m = measureOperandBytes(op.token, op.expectedType);
            if (m.error) {
                errors.push({
                    line: lineNum,
                    message: m.error,
                    codeLine: clean
                });
                operandErr = true;
                break;
            }
            if (op.token.kind === 'labelref') {
                labelUsages.push({
                    name: op.token.value,
                    line: lineNum
                });
            }
            instSize += m.size;
        }
        if (operandErr) continue;
        const isVararg = Boolean(def?.vararg);
        if (isVararg) instSize += 1;
        instructions.push({
            line: lineNum,
            opcodeRaw: finalRawOpcode,
            opcodeId: baseOpId,
            def,
            operands: ext.operands,
            byteOffset: currentOffset,
            byteSize: instSize,
            isVararg
        });
        currentOffset += instSize;
    }
    if (!hasCleoDirective) {
        warnings.push(`Falta directiva {$CLEO .${fallbackFormat}}; usando formato .${fallbackFormat} por defecto.`);
    }
    if (instructions.length === 0 && errors.length === 0) {
        errors.push({
            line: 1,
            message: 'El script no contiene ninguna instrucción CLEO compilable.'
        });
    }
    for (const usage of labelUsages){
        if (!labels.has(usage.name)) {
            errors.push({
                line: usage.line,
                message: `Etiqueta no definida '@${usage.name}'.`
            });
        }
    }
    if (errors.length > 0) {
        const endMs = performance.now();
        return {
            success: false,
            format: finalFormat,
            bytes: new Uint8Array(0),
            byteLength: 0,
            compileTimeMs: Math.max(1, Math.round(endMs - startMs)),
            instructionCount: instructions.length,
            labelCount: labels.size,
            errors,
            warnings
        };
    }
    const writer = new ByteWriter();
    const globals = new GlobalAllocator();
    for (const inst of instructions){
        if (inst.rawHex) {
            writer.writeBytes(inst.rawHex);
            continue;
        }
        writer.writeU16LE(inst.opcodeRaw);
        for (const op of inst.operands){
            encodeOperand(writer, op.token, op.expectedType, labels, globals);
        }
        if (inst.isVararg) {
            writer.writeU8(0x00);
        }
    }
    const bytes = writer.toUint8Array();
    const endMs = performance.now();
    return {
        success: true,
        format: finalFormat,
        bytes,
        byteLength: bytes.length,
        compileTimeMs: Math.max(1, Math.round(endMs - startMs)),
        instructionCount: instructions.length,
        labelCount: labels.size,
        errors: [],
        warnings
    };
}
function readI8(b) {
    return b > 127 ? b - 256 : b;
}
function readU16LE(bytes, pos) {
    return bytes[pos] | bytes[pos + 1] << 8;
}
function readI16LE(bytes, pos) {
    const v = readU16LE(bytes, pos);
    return v > 32767 ? v - 65536 : v;
}
function readI32LE(bytes, pos) {
    return new DataView(bytes.buffer, bytes.byteOffset + pos, 4).getInt32(0, true);
}
function readF32LE(bytes, pos) {
    return new DataView(bytes.buffer, bytes.byteOffset + pos, 4).getFloat32(0, true);
}
function formatFloat(v) {
    const rounded = Math.round(v * 10000) / 10000;
    const s = rounded.toString();
    return s.includes('.') ? s : `${s}.0`;
}
function isValidScmArgTag(tag) {
    return tag >= 0x01 && tag <= 0x0b || tag >= 0x0e && tag <= 0x11;
}
function decodeArg(bytes, pos, expectedType) {
    if (pos >= bytes.length) return {
        nextPos: pos,
        error: 'Fin inesperado del archivo binario'
    };
    const tag = bytes[pos];
    pos++;
    switch(tag){
        case 0x01:
            {
                if (pos + 4 > bytes.length) return {
                    nextPos: pos,
                    error: 'Int32 truncado'
                };
                const val = readI32LE(bytes, pos);
                pos += 4;
                if (expectedType === 'label' && val <= 0) {
                    const target = -val;
                    return {
                        arg: {
                            tag,
                            rawValue: target,
                            display: `@L_${target.toString(16).toUpperCase().padStart(4, '0')}`,
                            isNegOffset: true,
                            targetOffset: target
                        },
                        nextPos: pos
                    };
                }
                return {
                    arg: {
                        tag,
                        rawValue: val,
                        display: `${val}`
                    },
                    nextPos: pos
                };
            }
        case 0x02:
            {
                if (pos + 2 > bytes.length) return {
                    nextPos: pos,
                    error: 'Variable global truncada'
                };
                const off = readU16LE(bytes, pos);
                pos += 2;
                const name = REVERSE_GLOBALS[off] ?? `$${Math.floor(off / 4)}`;
                return {
                    arg: {
                        tag,
                        rawValue: off,
                        display: name
                    },
                    nextPos: pos
                };
            }
        case 0x03:
            {
                if (pos + 2 > bytes.length) return {
                    nextPos: pos,
                    error: 'Variable local truncada'
                };
                const idx = readU16LE(bytes, pos);
                pos += 2;
                return {
                    arg: {
                        tag,
                        rawValue: idx,
                        display: `${idx}@`
                    },
                    nextPos: pos
                };
            }
        case 0x04:
            {
                if (pos + 1 > bytes.length) return {
                    nextPos: pos,
                    error: 'Int8 truncado'
                };
                const val = readI8(bytes[pos]);
                pos += 1;
                const display = expectedType === 'model' && REVERSE_MODELS[val] ? REVERSE_MODELS[val] : `${val}`;
                return {
                    arg: {
                        tag,
                        rawValue: val,
                        display
                    },
                    nextPos: pos
                };
            }
        case 0x05:
            {
                if (pos + 2 > bytes.length) return {
                    nextPos: pos,
                    error: 'Int16 truncado'
                };
                const val = readI16LE(bytes, pos);
                pos += 2;
                const display = expectedType === 'model' && REVERSE_MODELS[val] ? REVERSE_MODELS[val] : `${val}`;
                return {
                    arg: {
                        tag,
                        rawValue: val,
                        display
                    },
                    nextPos: pos
                };
            }
        case 0x06:
            {
                if (pos + 4 > bytes.length) return {
                    nextPos: pos,
                    error: 'Float32 truncado'
                };
                const val = readF32LE(bytes, pos);
                pos += 4;
                return {
                    arg: {
                        tag,
                        rawValue: val,
                        display: formatFloat(val)
                    },
                    nextPos: pos
                };
            }
        case 0x07:
        case 0x08:
            {
                if (pos + 6 > bytes.length) return {
                    nextPos: pos,
                    error: 'Arreglo SCM truncado'
                };
                const baseOff = readU16LE(bytes, pos);
                const idxOff = readU16LE(bytes, pos + 2);
                const arrSize = bytes[pos + 4];
                const flags = bytes[pos + 5];
                pos += 6;
                const isGlobalIdx = (flags & 0x80) !== 0;
                const typeCode = flags & 0x03;
                const typeChar = typeCode === 1 ? 'f' : typeCode === 2 ? 's' : typeCode === 3 ? 'v' : 'i';
                const baseStr = tag === 0x08 ? `${baseOff}@` : REVERSE_GLOBALS[baseOff] ?? `$${Math.floor(baseOff / 4)}`;
                const idxStr = isGlobalIdx ? REVERSE_GLOBALS[idxOff] ?? `$${Math.floor(idxOff / 4)}` : `${idxOff}@`;
                const disp = `${baseStr}(${idxStr},${arrSize}${typeChar})`;
                return {
                    arg: {
                        tag,
                        rawValue: disp,
                        display: disp
                    },
                    nextPos: pos
                };
            }
        case 0x09:
            {
                if (pos + 8 > bytes.length) return {
                    nextPos: pos,
                    error: 'ShortString truncado'
                };
                let str = '';
                for(let i = 0; i < 8; i++){
                    const c = bytes[pos + i];
                    if (c === 0) break;
                    str += String.fromCharCode(c);
                }
                pos += 8;
                return {
                    arg: {
                        tag,
                        rawValue: str,
                        display: `'${str}'`
                    },
                    nextPos: pos
                };
            }
        case 0x0a:
            {
                if (pos + 2 > bytes.length) return {
                    nextPos: pos,
                    error: 'String global s$ truncada'
                };
                const off = readU16LE(bytes, pos);
                pos += 2;
                const name = `s$${Math.floor(off / 4)}`;
                return {
                    arg: {
                        tag,
                        rawValue: off,
                        display: name
                    },
                    nextPos: pos
                };
            }
        case 0x0b:
            {
                if (pos + 2 > bytes.length) return {
                    nextPos: pos,
                    error: 'String local @s truncada'
                };
                const idx = readU16LE(bytes, pos);
                pos += 2;
                return {
                    arg: {
                        tag,
                        rawValue: idx,
                        display: `${idx}@s`
                    },
                    nextPos: pos
                };
            }
        case 0x0e:
            {
                if (pos + 1 > bytes.length) return {
                    nextPos: pos,
                    error: 'String length truncado'
                };
                const slen = bytes[pos];
                pos += 1;
                if (pos + slen > bytes.length) return {
                    nextPos: pos,
                    error: 'VarString truncado'
                };
                let str = '';
                for(let i = 0; i < slen; i++){
                    str += String.fromCharCode(bytes[pos + i]);
                }
                pos += slen;
                return {
                    arg: {
                        tag,
                        rawValue: str,
                        display: `"${str}"`
                    },
                    nextPos: pos
                };
            }
        case 0x0f:
            {
                if (pos + 16 > bytes.length) return {
                    nextPos: pos,
                    error: 'LongString16 truncado'
                };
                let str = '';
                for(let i = 0; i < 16; i++){
                    const c = bytes[pos + i];
                    if (c === 0) break;
                    str += String.fromCharCode(c);
                }
                pos += 16;
                return {
                    arg: {
                        tag,
                        rawValue: str,
                        display: `'${str}'`
                    },
                    nextPos: pos
                };
            }
        case 0x10:
            {
                if (pos + 2 > bytes.length) return {
                    nextPos: pos,
                    error: 'String global v$ truncada'
                };
                const off = readU16LE(bytes, pos);
                pos += 2;
                const name = `v$${Math.floor(off / 4)}`;
                return {
                    arg: {
                        tag,
                        rawValue: off,
                        display: name
                    },
                    nextPos: pos
                };
            }
        case 0x11:
            {
                if (pos + 2 > bytes.length) return {
                    nextPos: pos,
                    error: 'String local @v truncada'
                };
                const idx = readU16LE(bytes, pos);
                pos += 2;
                return {
                    arg: {
                        tag,
                        rawValue: idx,
                        display: `${idx}@v`
                    },
                    nextPos: pos
                };
            }
        default:
            return {
                nextPos: pos,
                error: `Tipo de operando SCM desconocido: 0x${tag.toString(16).padStart(2, '0')}`
            };
    }
}
function decodeUnknownOpcodeArgs(bytes, startPos) {
    let cursor = startPos;
    const collected = [];
    const snapshots = [
        {
            args: [],
            nextPos: startPos
        }
    ];
    for(let count = 0; count < 10 && cursor < bytes.length; count++){
        const tag = bytes[cursor];
        if (!isValidScmArgTag(tag)) break;
        const res = decodeArg(bytes, cursor, 'any');
        if (res.error || !res.arg) break;
        cursor = res.nextPos;
        collected.push(res.arg);
        snapshots.push({
            args: [
                ...collected
            ],
            nextPos: cursor
        });
    }
    for(let idx = snapshots.length - 1; idx >= 0; idx--){
        const snap = snapshots[idx];
        if (snap.nextPos === bytes.length) return snap;
        if (snap.nextPos + 2 <= bytes.length) {
            const nextOp = readU16LE(bytes, snap.nextPos) & 0x7fff;
            if (resolveOpcodeDef(nextOp)) return snap;
        }
    }
    return snapshots[snapshots.length - 1];
}
function disassembleCleoBinary(bytes, format = 'csa') {
    const errors = [];
    const rawInstructions = [];
    if (bytes.length < 2) {
        return {
            success: false,
            format,
            source: '',
            byteLength: bytes.length,
            instructionCount: 0,
            errors: [
                'Archivo binario demasiado pequeño para ser un script CLEO válido (< 2 bytes).'
            ],
            hexLines: []
        };
    }
    let pos = 0;
    const labelOffsets = new Set();
    while(pos < bytes.length){
        if (pos + 2 > bytes.length) {
            errors.push(`Byte suelto al final del archivo en offset 0x${pos.toString(16)}`);
            break;
        }
        const instStart = pos;
        const rawOpcode = readU16LE(bytes, pos);
        pos += 2;
        const negated = (rawOpcode & 0x8000) !== 0;
        const baseId = rawOpcode & 0x7fff;
        const hexId = baseId.toString(16).toUpperCase().padStart(4, '0');
        const def = resolveOpcodeDef(baseId);
        const decodedArgs = [];
        const targetOffsets = [];
        if (def) {
            for (const sp of def.scmParams){
                const res = decodeArg(bytes, pos, sp.type);
                if (res.error || !res.arg) {
                    errors.push(`Offset 0x${instStart.toString(16)} (${hexId}): ${res.error}`);
                    break;
                }
                pos = res.nextPos;
                decodedArgs.push(res.arg);
                if (res.arg.isNegOffset && res.arg.targetOffset !== undefined) {
                    targetOffsets.push(res.arg.targetOffset);
                    labelOffsets.add(res.arg.targetOffset);
                }
            }
            if (def.vararg) {
                while(pos < bytes.length && bytes[pos] !== 0x00){
                    const res = decodeArg(bytes, pos, 'any');
                    if (res.error || !res.arg) {
                        errors.push(`Offset 0x${instStart.toString(16)} (${hexId} vararg): ${res.error}`);
                        break;
                    }
                    pos = res.nextPos;
                    decodedArgs.push(res.arg);
                }
                if (pos < bytes.length && bytes[pos] === 0x00) pos++;
            }
            if (errors.length > 0) break;
            let formattedBody = def.template;
            for(let idx = 0; idx < def.scmParams.length; idx++){
                const slotName = def.scmParams[idx].name;
                formattedBody = formattedBody.replace(`{${slotName}}`, decodedArgs[idx].display);
            }
            if (decodedArgs.length > def.scmParams.length) {
                const extra = decodedArgs.slice(def.scmParams.length).map((a)=>a.display).join(' ');
                formattedBody += ` ${extra}`;
            }
            const prefix = negated ? `not ${hexId}:` : `${hexId}:`;
            rawInstructions.push({
                offset: instStart,
                endOffset: pos,
                opcodeRaw: rawOpcode,
                negated,
                def,
                text: `${prefix} ${formattedBody}`.trim(),
                targetOffsets
            });
        } else {
            const heuristic = decodeUnknownOpcodeArgs(bytes, pos);
            pos = heuristic.nextPos;
            const argStr = heuristic.args.map((a)=>a.display).join(' ');
            const prefix = negated ? `not ${hexId}:` : `${hexId}:`;
            rawInstructions.push({
                offset: instStart,
                endOffset: pos,
                opcodeRaw: rawOpcode,
                negated,
                text: `${prefix} ${argStr}`.trim(),
                targetOffsets: []
            });
        }
    }
    const lines = [
        `{$CLEO .${format}}`
    ];
    const hexLines = [];
    for (const inst of rawInstructions){
        if (labelOffsets.has(inst.offset)) {
            lines.push('');
            lines.push(`:L_${inst.offset.toString(16).toUpperCase().padStart(4, '0')}`);
        }
        lines.push(inst.text);
        const slice = bytes.slice(inst.offset, inst.endOffset);
        const hex = Array.from(slice).map((b)=>b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
        const ascii = Array.from(slice).map((b)=>b >= 32 && b <= 126 ? String.fromCharCode(b) : '.').join('');
        hexLines.push({
            offset: `0x${inst.offset.toString(16).toUpperCase().padStart(4, '0')}`,
            hex,
            ascii,
            instruction: inst.text
        });
    }
    return {
        success: errors.length === 0,
        format,
        source: lines.join('\n'),
        byteLength: bytes.length,
        instructionCount: rawInstructions.length,
        errors,
        hexLines
    };
}
function formatBytesSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(2)} KB`;
}

global.CleoEngine = { compileCleoScript, disassembleCleoBinary, formatBytesSize, loadBuiltinCatalog, loadExternalCatalog, clearExternalCatalog, getCatalogStats, getCatalogKeywords, OPCODES, MODEL_IDS, BUILTIN_GLOBALS };
})(typeof window !== "undefined" ? window : globalThis);
