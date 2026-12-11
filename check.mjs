import {test} from 'node:test';
import assert from 'node:assert/strict';
import {app, normalize, parseCsv, summarizeWeights} from './app.mjs';

test(app.title, () => app.check());

test('quoted headers and values work with a UTF-8 byte-order mark', () => {
  const raw = parseCsv('\uFEFF"State","SNAP","Fruit"\r\n"NC","Y","N"\r\n');
  assert.deepEqual(raw,[{state:'NC',snap:'Y',fruit:'N'}]);
  const {data,issues}=normalize(raw);
  assert.equal(data[0].Division,'South Atlantic');
  assert.equal(data[0].Nutrition,'Y');
  assert.equal(issues.length,0);
});

test('invalid counts, duplicate headers, and ragged rows fail clearly', () => {
  assert.throws(()=>parseCsv('State,STATE\nNC,NC'),RangeError);
  assert.throws(()=>parseCsv('State,SNAP\nNC'),RangeError);
  assert.throws(()=>parseCsv('State,SNAP\n"NC,Y'),RangeError);
});

test('market weights use national and divisional denominators independently', () => {
 const south={Division:'South Atlantic',Nutrition:'Y',Food:'Y',Plants:'?',Crafts:'N'};
 const pacific={Division:'Pacific',Nutrition:'Y',Food:'N',Plants:'?',Crafts:'N'};
 const result=summarizeWeights([south,pacific],'South Atlantic');
 const [nutrition,food,plants,crafts]=result.rows;
 assert.equal(result.total,2);
 assert.equal(nutrition.tWeight,.5);
 assert.equal(food.tWeight,1);
 assert.equal(food.dWeight,.5);
 assert.equal(plants.tWeight,null);
 assert.equal(plants.prevalence,null);
 assert.equal(crafts.prevalence,0);
 assert.equal(summarizeWeights([south,pacific],'Mountain').rows[0].dWeight,null);
});
