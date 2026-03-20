import test from 'node:test';
import assert from 'node:assert/strict';
import { CalorieModel } from '../model.js';

test('estimateDailyCalories returns sane range', () => {
  const model = new CalorieModel();
  const estimate = model.estimateDailyCalories({
    age: 30,
    sex: 'male',
    height: 180,
    weight: 80,
    activity: 'moderate',
    goal: 'maintain',
  });

  assert.ok(estimate >= 1200);
  assert.ok(estimate <= 4500);
});

test('feedback updates bias in expected direction', () => {
  const model = new CalorieModel({ bias: 0 });
  model.applyFeedback(2800, 0.8);
  assert.ok(model.bias < 0);
});
