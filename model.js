export const activityMultipliers = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  extreme: 1.9,
};

export const goalOffsets = {
  maintain: 0,
  lose: -400,
  gain: 300,
};

export class CalorieModel {
  constructor(data = {}) {
    this.bias = Number(data.bias ?? 0);
    this.learningRate = 0.05;
  }

  estimateDailyCalories(profile) {
    const bmr = this.#mifflinStJeor(profile);
    const tdee = bmr * activityMultipliers[profile.activity];
    const adjusted = tdee + goalOffsets[profile.goal] + this.bias;
    return Math.max(1200, Math.round(adjusted));
  }

  applyFeedback(weeklyCalories, observedWeightChangeKg) {
    const predictedWeightChangeKg = (weeklyCalories * 7 - this.estimatedMaintenance() * 7) / 7700;
    const error = observedWeightChangeKg - predictedWeightChangeKg;
    this.bias += -error * 7700 * this.learningRate / 7;
    this.bias = Math.max(-700, Math.min(700, this.bias));
  }

  estimatedMaintenance() {
    return 2200 + this.bias;
  }

  #mifflinStJeor(profile) {
    const s = profile.sex === "male" ? 5 : -161;
    return 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + s;
  }
}
