import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  compileCleoScript,
  disassembleCleoBinary,
  formatBytesSize,
  loadBuiltinCatalog,
  loadExternalCatalog,
  clearExternalCatalog,
  getCatalogStats,
} from './cleo_engine.ts';

const require = createRequire(import.meta.url);
const builtinSbl = require('../app/src/main/assets/ui/sbl_builtin.js');

test('compiles spawn_infernus.csa into valid SCM bytes and disassembles back cleanly', () => {
  const src = `{$CLEO .csa}
0000: NOP
03A4: thread 'INFERN'

:SPAWN_CAR
0001: wait 250 ms
0247: load_model #INFERNUS
038B: load_requested_models
00A5: $CAR = create_car #INFERNUS at 2491.0 -1668.0 13.3
01C3: remove_references_to_car $CAR
0A93: end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.format, 'csa');
  assert.equal(res.instructionCount, 8);
  assert.ok(res.byteLength > 30);

  // Verify first two bytes are 0000 NOP (0x00, 0x00)
  assert.equal(res.bytes[0], 0x00);
  assert.equal(res.bytes[1], 0x00);
  // Verify next two bytes are 03A4 LE (0xA4, 0x03)
  assert.equal(res.bytes[2], 0xa4);
  assert.equal(res.bytes[3], 0x03);
  // Verify 0x09 short string tag
  assert.equal(res.bytes[4], 0x09);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.equal(dis.instructionCount, 8);
  assert.match(dis.source, /0247: load_model #INFERNUS/);
  assert.match(dis.source, /00A5: \$CAR = create_car #INFERNUS at 2491\.0 -1668\.0 13\.3/);
  assert.match(dis.source, /0A93: end_custom_thread/);
});

test('compiles jump offsets as negative CLEO script offsets and roundtrips', () => {
  const src = `{$CLEO .csa}
0000: NOP
03A4: thread 'GODCJ'

:LOOP_GOD
0001: wait 100 ms
00D6: if
0256: player $PLAYER_CHAR defined
004D: jump_if_false @LOOP_GOD
02AB: set_actor $PLAYER_ACTOR immunities BP 1 FP 1 EP 1 CP 1 MP 1
0002: jump @LOOP_GOD`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.labelCount, 1);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true);
  assert.match(dis.source, /:L_000D/);
  assert.match(dis.source, /004D: jump_if_false @L_000D/);
  assert.match(dis.source, /0002: jump @L_000D/);

  // Re-compile disassembled source!
  const recomp = compileCleoScript(dis.source, 'csa');
  assert.equal(recomp.success, true);
  assert.deepEqual(recomp.bytes, res.bytes);
});

test('reports exact line numbers on syntax, unknown label, and invalid parameter errors', () => {
  const badSrc = `{$CLEO .csi}
0000: NOP
0001: wait "not_an_int" ms
0002: jump @NON_EXISTENT
0247: load_model #NO_SUCH_CAR`;

  const res = compileCleoScript(badSrc, 'csi');
  assert.equal(res.success, false);
  assert.equal(res.errors.length, 3);
  assert.equal(res.errors[0].line, 3);
  assert.equal(res.errors[1].line, 5);
  assert.equal(res.errors[2].line, 4);
});

test('formats byte sizes accurately', () => {
  assert.equal(formatBytesSize(512), '512 B');
  assert.equal(formatBytesSize(1454), '1.42 KB');
});

test('compiles Sanny Builder syntax without hex opcode prefixes into valid SCM bytes', () => {
  const sannySrc = `{$CLEO .csa}
NOP
thread 'SANNY'
0@ = 0

:LOOP_TEST
wait 250
if
not actor $PLAYER_ACTOR driving
jf @LOOP_TEST
$CAR = actor $PLAYER_ACTOR car
0@ += 1
give_car $CAR nitro 2
jump @LOOP_TEST`;

  const res = compileCleoScript(sannySrc, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.instructionCount, 11);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /03A4: thread 'SANNY'/);
  assert.match(dis.source, /not 00DF: actor \$PLAYER_ACTOR driving/);
  assert.match(dis.source, /004D: jump_if_false @L_/);
  assert.match(dis.source, /09E9: give_car \$CAR nitro 2/);
});

test('compiles structured if/then/else/end, if and/or, and comparison operators (<, <=, !=)', () => {
  const src = `{$CLEO .csa}
NOP
thread 'IFBLK'
0@ = 5

if 0@ < 10 then
  wait 50
else
  wait 100
end

if and
  0@ != 0
  0@ <= 10
then
  0@ += 1
end
end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /00D6: if 0/);
  assert.match(dis.source, /00D6: if 1/);
  assert.match(dis.source, /not 0029:/);
  assert.match(dis.source, /not 0039:/);
  assert.match(dis.source, /not 0019:/);
});

test('compiles while/end, repeat/until, for/to/downto/step/end, break, and continue', () => {
  const src = `{$CLEO .csa}
NOP
thread 'LOOPS'
1@ = 3

while 0@ < 5
  0@ += 1
  if 0@ == 2 then
    continue
  end
  if 0@ == 4 then
    break
  end
end

repeat
  wait 10
  1@ -= 1
until 1@ == 0

for 2@ = 1 to 5 step 2
  wait 5
end

for 3@ = 1@ downto 0
  wait 1
end
end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /004D: jump_if_false @L_/);
  assert.match(dis.source, /0002: jump @L_/);
  assert.match(dis.source, /0A93: end_custom_thread/);
});

test('compiles const/var/hex blocks and Class.Method dot syntax', () => {
  const src = `{$CLEO .csi}
const
  DELAY_MS = 250
  SPAWN_CAR = #BULLET
end

var
  0@ : Float
end

NOP
thread 'DOTSYN'
0@ = 100
wait DELAY_MS
Model.Load(SPAWN_CAR)
Model.LoadRequested()
if Player.Defined($PLAYER_CHAR) then
  $CAR = Car.Create(SPAWN_CAR, 2491.0, -1668.0, 13.3)
  Actor.PutAt($PLAYER_ACTOR, 2491.0, -1668.0, 14.0)
  Actor.Health($PLAYER_ACTOR) = 200
end
hex
  00 00
end
end_custom_thread`;

  const res = compileCleoScript(src, 'csi');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.format, 'csi');

  const dis = disassembleCleoBinary(res.bytes, 'csi');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /0007: 0@ = 100\.0/);
  assert.match(dis.source, /0247: load_model #BULLET/);
  assert.match(dis.source, /00A5: \$CAR = create_car #BULLET/);
  assert.match(dis.source, /00A1: put_actor \$PLAYER_ACTOR at 2491\.0 -1668\.0 14\.0/);
  assert.match(dis.source, /0223: set_actor \$PLAYER_ACTOR health_to 200/);
});

test('compiles unknown 4-hex opcode and disassembles via heuristic alignment', () => {
  const src = `{$CLEO .csa}
0000: NOP
06E7: 0@ 100 1.5 'TEST'
0A93: end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.instructionCount, 3);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.equal(dis.instructionCount, 3);
  assert.match(dis.source, /06E7: 0@ 100 1\.5 'TEST'/);
  assert.match(dis.source, /0A93: end_custom_thread/);
});

test('compiles SCM arrays, string variables, switch/case/default, inc/dec, var-to-var math, and numeric model IDs', () => {
  const src = `{$CLEO .csa}
{$NOSOURCE}
0000: NOP
03A4: thread 'EXTEND'
0@ = 1
1@ = 2
inc(0@)
0@++
dec(1@)
1@--
0@ += 1@
$CAR /= $TEMP
0247: load_model #411
0AD3: string_format s$MSG format "Val=%d" 0@(1@,5i)
0AD3: string_format 2@s format "Arr=%f" $ARR($TEMP,4f)
0AD3: string_format v$LONG format "Long=%s" 3@v
switch 0@
  case 1
    wait 10
  case 2
    wait 20
  default
    wait 30
end
0A93: end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /005A: 0@ \+= 1@/);
  assert.match(dis.source, /0070: \$CAR \/= \$TEMP/);
  assert.match(dis.source, /0247: load_model #INFERNUS/);
  assert.match(dis.source, /0@\(1@,5i\)/);
  assert.match(dis.source, /\$\d+\(\$TEMP,4f\)/);
  assert.match(dis.source, /2@s/);
  assert.match(dis.source, /3@v/);
  assert.match(dis.source, /0A93: end_custom_thread/);
});

test('loads external GitHub Sanny Builder catalog, resolves Class.Method, mnemonics, and enums', () => {
  clearExternalCatalog();
  const stats = loadExternalCatalog({
    source: 'Sanny Builder Library (GitHub)',
    syncedAt: 1700000000000,
    commands: [
      {
        id: 0x04ed,
        name: 'REQUEST_ANIMATION',
        cls: 'Streaming',
        member: 'RequestAnimation',
        inputs: ['shortstr'],
        outputs: [],
      },
      {
        id: 0x04ee,
        name: 'HAS_ANIMATION_LOADED',
        cls: 'Streaming',
        member: 'HasAnimationLoaded',
        inputs: ['shortstr'],
        outputs: [],
        isCondition: true,
      },
      {
        id: 0x0605,
        name: 'TASK_PLAY_ANIM',
        cls: 'Task',
        member: 'PlayAnim',
        inputs: ['var', 'shortstr', 'shortstr', 'float', 'int', 'int', 'int', 'int', 'int'],
        outputs: [],
      },
      {
        id: 0x02c0,
        name: 'GET_CHAR_COORDINATES',
        cls: 'Char',
        member: 'GetCoordinates',
        inputs: ['var'],
        outputs: ['var', 'var', 'var'],
      },
      {
        id: 0x0470,
        name: 'GET_CURRENT_CHAR_WEAPON',
        cls: 'Char',
        member: 'GetCurrentWeapon',
        inputs: ['var'],
        outputs: ['var'],
      },
    ],
    enums: {
      WeaponType: { AK47: 30, M4: 31 },
    },
  });

  assert.equal(stats.enumCount, 2);
  assert.equal(getCatalogStats().synced, true);

  const src = `{$CLEO .csi}
NOP
thread 'SBLTST'
Streaming.RequestAnimation('BOMBER')
while not Streaming.HasAnimationLoaded('BOMBER')
  wait 0
end
0605: task_play_anim $PLAYER_ACTOR anim 'BOM_PLANT' IFP 'BOMBER' framedelta 4.0 loop 0 lockX 0 lockY 0 lockF 0 time -1
$POS_X, $POS_Y, $POS_Z = Char.GetCoordinates($PLAYER_ACTOR)
0@ = Actor.GetCurrentWeapon($PLAYER_ACTOR)
if 0@ == WeaponType.AK47 then
  wait 100
end
end_custom_thread`;

  const res = compileCleoScript(src, 'csi');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csi');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /04ED: request_animation 'BOMBER'/);
  assert.match(dis.source, /not 04EE: has_animation_loaded 'BOMBER'/);
  assert.match(dis.source, /0605: task_play_anim \$PLAYER_ACTOR "BOM_PLANT" 'BOMBER'/);
  assert.match(dis.source, /0470: 0@ = get_current_char_weapon \$PLAYER_ACTOR/);
  assert.match(dis.source, /0039: 0@ == 30/);

  clearExternalCatalog();
  assert.equal(getCatalogStats().synced, false);
});

test('compiles Sanny Builder function/ret/end with forward calls, Float params, multi-return, and safety returns', () => {
  const src = `{$CLEO .csa}
NOP
thread 'FNTEST'
0@ = CalcScore(10, 2.5)
1@, 2@ = SwapPair(5, 9)
HelperNoReturn($PLAYER_ACTOR)
if IsPositive(0@) then
  wait 50
end

function CalcScore(base: Int, mult: Float): Int
  if base < 0 then
    ret 0
  end
  mult = 4
  base += 2
  ret base
end

function SwapPair(a: Int, b: Int)
  ret b, a
end

function HelperNoReturn(actor: Int)
  wait 10
end

function IsPositive(val: Int)
  if val > 0 then
    return_true
    ret
  end
  return_false
end`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  // Forward calls lowered to 0AB1: cleo_call
  assert.match(dis.source, /0AB1: cleo_call @L_/);
  // Safety end_custom_thread emitted before hoisted function bodies
  assert.match(dis.source, /0A93: end_custom_thread/);
  // Typed Float parameter 'mult: Float' with 'mult = 4' compiled as float 4.0 (0007)
  assert.match(dis.source, /0007: 1@ = 4\.0/);
  // Explicit ret and auto-emitted cleo_return 0
  assert.match(dis.source, /0AB2: cleo_return 1 0@/);
  assert.match(dis.source, /0AB2: cleo_return 2 1@ 0@/);
  assert.match(dis.source, /0AB2: cleo_return 0/);

  // Re-compile disassembled binary to verify exact roundtrip
  const recomp = compileCleoScript(dis.source, 'csa');
  assert.equal(recomp.success, true, `Recompile errors: ${JSON.stringify(recomp.errors)}`);
  assert.deepEqual(recomp.bytes, res.bytes);
});

test('reports clear errors for ret outside function and nested function definitions', () => {
  const badSrc = `{$CLEO .csa}
NOP
ret 1
function Outer()
  function Inner()
  end
end`;

  const res = compileCleoScript(badSrc, 'csa');
  assert.equal(res.success, false);
  assert.ok(res.errors.some((e) => e.line === 3 && /ret/i.test(e.message)));
  assert.ok(res.errors.some((e) => e.line === 5 && /anidar/i.test(e.message)));
});

test('supports multiline /* ... */ and { ... } comments, comma-separated var, and {$CLEO .cs}/default .csa detection', () => {
  const src = `/*
   Multi-line header comment
   should be ignored cleanly without breaking line numbers
*/
{$CLEO .cs}
{ Another curly comment
  spanning multiple lines }
var
  0@, 1@ : Float
end
NOP
thread 'COMMNT'
0@ = 12
1@ = 34
end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.format, 'csa');

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true);
  assert.match(dis.source, /0007: 0@ = 12\.0/);
  assert.match(dis.source, /0007: 1@ = 34\.0/);

  // Missing {$CLEO} directive should default to .csa
  const noDirSrc = `0000: NOP\n0A93: end_custom_thread`;
  const noDirRes = compileCleoScript(noDirSrc, 'csa');
  assert.equal(noDirRes.success, true);
  assert.equal(noDirRes.format, 'csa');
});

test('compiles compound inline if/while and/or, natural SCM operand order without =, aliases, and CLEO 4 opcodes', () => {
  const src = `{$CLEO .csi}
NOP
thread 'FLEXSB'
0@ = 1
1@ = 5
if 0@ == 1 and 1@ > 2 then
  wait 50
end
if 0@ == 9 or 1@ == 5 then
  0247: request_model #INFERNUS
  038B: load_requested_models
end
while 0@ < 3 and 1@ > 0
  0@ += 1
end
03C0: store_car_char_is_in_no_save $PLAYER_ACTOR $CAR
01B2: give_weapon_to_char $PLAYER_ACTOR 24 250
if 0AAB: file_exists "cleo/config.ini" then
  0AF0: 2@ = get_int_from_ini_file "cleo/config.ini" section "Main" key "Speed"
  0AF1: write_int 10 to_ini_file "cleo/config.ini" section "Main" key "Speed"
end
end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.format, 'csi');

  const dis = disassembleCleoBinary(res.bytes, 'csi');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /00D6: if 0/);
  assert.match(dis.source, /00D6: if 1/);
  assert.match(dis.source, /03C0: \$CAR = actor \$PLAYER_ACTOR car/);
  assert.match(dis.source, /01B2: give_actor \$PLAYER_ACTOR weapon 24 ammo 250/);
  assert.match(dis.source, /0AAB: file_exists "cleo\/config\.ini"/);
  assert.match(dis.source, /0AF0: 2@ = (?:read|get)_int_from_ini_file "cleo\/config\.ini" section "Main" key "Speed"/);
  assert.match(dis.source, /0AF1: write_int 10 to_ini_file "cleo\/config\.ini" section "Main" key "Speed"/);
});

test('loads offline 3,102-command Sanny Builder catalog and resolves built-in Class.Method & Enum.Member without GitHub sync', () => {
  clearExternalCatalog();
  const stats = loadBuiltinCatalog(builtinSbl);
  assert.ok(stats.commandCount >= 3100, `Expected >= 3100 commands, got ${stats.commandCount}`);
  assert.ok(stats.enumCount >= 100, `Expected >= 100 enums, got ${stats.enumCount}`);
  assert.equal(getCatalogStats().synced, false);
  assert.ok(getCatalogStats().commandCount >= 3100);

  const src = `{$CLEO .csi}
NOP
thread 'OFFSBL'
Streaming.RequestModel(#INFERNUS)
Streaming.LoadAllModelsNow()
0@ = Char.GetCurrentWeapon($PLAYER_ACTOR)
if 0@ == WeaponType.Ak47 then
  wait 50
end
end_custom_thread`;

  const res = compileCleoScript(src, 'csi');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csi');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /0247: load_model #INFERNUS/);
  assert.match(dis.source, /038B: load_requested_models/);
  assert.match(dis.source, /0470: 0@ = get_current_char_weapon \$PLAYER_ACTOR/);
  assert.match(dis.source, /0039: 0@ == 30/);
});

test('compiles gang hand-animation script with true/false literals, 04ED/04EE/0605/0812/0611/0687/04EF, and roundtrips cleanly', () => {
  loadBuiltinCatalog(builtinSbl);
  const src = `{$CLEO .csa}
NOP
thread 'GANGANI'
04ED: request_animation "GANGS"
while not 04EE: has_animation_loaded "GANGS"
  wait 0
end
0605: task_play_anim $PLAYER_ACTOR "PRTIAL_GNGTLKA" "GANGS" 4.0 false false false false -1
0812: AS_actor $PLAYER_ACTOR perform_animation "HANDSUP" IFP "PED" framedelta 4.0 loopA true lockX false lockY false lockF false time -1
wait 1500
if 0611: is_char_playing_anim $PLAYER_ACTOR "PRTIAL_GNGTLKA" then
  0687: clear_actor $PLAYER_ACTOR tasks
end
04EF: remove_animation "GANGS"
0A93: end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /04ED: request_animation "GANGS"/);
  assert.match(dis.source, /not 04EE: has_animation_loaded "GANGS"/);
  assert.match(dis.source, /0605: task_play_anim \$PLAYER_ACTOR "PRTIAL_GNGTLKA" "GANGS" framedelta 4\.0 loop 0 lockX 0 lockY 0 lockF 0 time -1/);
  assert.match(dis.source, /0812: AS_actor \$PLAYER_ACTOR perform_animation "HANDSUP" IFP "PED" framedelta 4\.0 loop 1 lockX 0 lockY 0 lockF 0 time -1/);
  assert.match(dis.source, /0611: is_char_playing_anim \$PLAYER_ACTOR "PRTIAL_GNGTLKA"/);
  assert.match(dis.source, /0687: clear_actor \$PLAYER_ACTOR tasks/);
  assert.match(dis.source, /04EF: remove_animation "GANGS"/);
  assert.match(dis.source, /0A93: end_custom_thread/);

  const recomp = compileCleoScript(dis.source, 'csa');
  assert.equal(recomp.success, true, `Recompile errors: ${JSON.stringify(recomp.errors)}`);
  assert.deepEqual(recomp.bytes, res.bytes);
});

test('compiles parenthesized conditions, string var assignments, multi-output space assignments, and float binary self-math', () => {
  loadBuiltinCatalog(builtinSbl);
  const src = `{$CLEO .csa}
var
  0@ : Float
end
NOP
thread 'SBEXTRA'
0@ = 1.0
1@ = 2
0@ = 0@ + 1.5
0@s = 'GANGS'
s$MSG = "OK"
$POS_X, $POS_Y, $POS_Z = get_char_coordinates $PLAYER_ACTOR
if (0@ == 2.5 and 1@ >= 2) then
  wait 50
end
end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /0007: 0@ = 1\.0/);
  assert.match(dis.source, /000B: 0@ \+= 1\.5/);
  assert.match(dis.source, /05AA: 0@s = 'GANGS'/);
  assert.match(dis.source, /05A9: s\$\d+ = "OK"/);
  assert.match(dis.source, /00A0: store_actor \$PLAYER_ACTOR position_to \$POS_X \$POS_Y \$POS_Z/);
  assert.match(dis.source, /00D6: if 1/);
  assert.match(dis.source, /0043: 0@ == 2\.5/);
  assert.match(dis.source, /0029: 1@ >= 2/);
});

test('supports sa_mobile enums (auto-increment & string), subclass Class.Methods, Android CLEO opcodes (0A8C-0A90/0DD8), and Sanny operators', () => {
  clearExternalCatalog();
  loadBuiltinCatalog(builtinSbl);

  const src = `{$CLEO .csa}
var
  0@ : Int
  1@ : Float
  2@ : Float
end
NOP
thread 'MOBSA'
0@ = BodyPart.Head
1@ =# 0@
1@ +=@ 0.5
0@ = 3@ + 4@
0@s = AnimGroup.Gang1
s$GAR = GarageName.Cjsafe
$CAR = Boat.Create(#REEFER, 100.0, 200.0, 1.0)
Boat.Anchor($CAR, true)
Streaming.LoadAllModels()
if and
  Hid.IsPressed(PadId.Touch)
  Hid.IsButtonPressed(PadId.Touch, TouchPoints.Center)
  0@s == 'gang1'
then
  2@ = Memory.Read(0x1000, 4, true)
  Hid.GetTouchPointState(TouchPoints.Center, 50, 3@)
  Widget.IsPressed(WidgetId.Horn)
end
if not Hid.IsReleased(1) then
  Game.UnlockAchievement(1)
  Player.ReleaseWeaponLock()
end
end_custom_thread`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /0006: 0@ = 1/);
  assert.match(dis.source, /0093: 1@ =# 0@/);
  assert.match(dis.source, /0079: 1@ \+=@ 0\.5/);
  assert.match(dis.source, /05AA: 0@s = 'gang1'/);
  assert.match(dis.source, /05A9: s\$\d+ = 'cjsafe'/);
  assert.match(dis.source, /00A5: \$CAR = create_car #REEFER/);
  assert.match(dis.source, /0A8C: load_all_streaming_models/);
  assert.match(dis.source, /0A90: is_hid_pressed/);
  assert.match(dis.source, /00E1: is_button_pressed/);
  assert.match(dis.source, /05AE: 0@s == 'gang1'/);
  assert.match(dis.source, /0DD8: 2@ = read_memory/);
  assert.match(dis.source, /0DE0: 3@ = get_touch_point_state/);
  assert.match(dis.source, /0A51: is_widget_pressed/);
  assert.match(dis.source, /0A8D: is_hid_released/);
  assert.match(dis.source, /0A8E: unlock_achievement/);
  assert.match(dis.source, /0A8F: release_weapon_lock/);
  assert.match(dis.source, /0A93: end_custom_thread/);
});

test('compiles bitwise compound operators, SCM array assignments/math/comparisons, 0@ = @LABEL shorthand, and Char/Vehicle property aliases', () => {
  loadBuiltinCatalog(builtinSbl);
  const src = `{$CLEO .csa}
NOP
thread 'EDGEALL'
0@ = @DATA
1@ = 0
0@(1@,4i) = 10
0@(1@,4i) += 5
0@(1@,4i)++
if 0@(1@,4i) == 16 then
  2@ = Char.Health($PLAYER_ACTOR)
  Char.Health($PLAYER_ACTOR) = 200
  3@ = 15
  3@ &= 7
  3@ |= 8
  3@ ^= 1
  3@ %= 5
  3@ <<= 2
  3@ >>= 1
end
end_custom_thread

:DATA
hex
  DE AD BE EF
end`;

  const res = compileCleoScript(src, 'csa');
  assert.equal(res.success, true, `Errors: ${JSON.stringify(res.errors)}`);

  const dis = disassembleCleoBinary(res.bytes, 'csa');
  assert.equal(dis.success, true, `Disassemble errors: ${JSON.stringify(dis.errors)}`);
  assert.match(dis.source, /0AC6: 0@ = label @L_/);
  assert.match(dis.source, /0006: 0@\(1@,4i\) = 10/);
  assert.match(dis.source, /000A: 0@\(1@,4i\) \+= 5/);
  assert.match(dis.source, /0226: 2@ = actor \$PLAYER_ACTOR health/);
  assert.match(dis.source, /0223: set_actor \$PLAYER_ACTOR health_to 200/);
  assert.match(dis.source, /0B17:/);
  assert.match(dis.source, /0B18:/);
  assert.match(dis.source, /0B19:/);
  assert.match(dis.source, /0B1B:/);
  assert.match(dis.source, /0B1D:/);
  assert.match(dis.source, /0B1C:/);
});

