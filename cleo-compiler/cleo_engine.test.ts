import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compileCleoScript,
  disassembleCleoBinary,
  formatBytesSize,
} from './cleo_engine.ts';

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

