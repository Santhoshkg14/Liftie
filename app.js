import { CalorieModel } from "./model.js";

const STORAGE_KEY = "fitai_tracker_v1";

function getDefaultState() {
  return {
    profile: null,
    meals: [],
    model: { bias: 0 },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultState(),
      ...parsed,
      meals: Array.isArray(parsed.meals) ? parsed.meals : [],
    };
  } catch {
    return getDefaultState();
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function sanitizeText(value) {
  return value.trim().replace(/\s+/g, " ").slice(0, 80);
}

function createApp() {
  const state = loadState();
  const model = new CalorieModel(state.model);

  const profileForm = document.querySelector("#profile-form");
  const mealForm = document.querySelector("#meal-form");
  const feedbackForm = document.querySelector("#feedback-form");
  const recommendationEl = document.querySelector("#recommendation");
  const todayCaloriesEl = document.querySelector("#todayCalories");
  const remainingCaloriesEl = document.querySelector("#remainingCalories");
  const mealListEl = document.querySelector("#mealList");
  const modelStateEl = document.querySelector("#modelState");

  function currentTargetCalories() {
    if (!state.profile) return 0;
    return model.estimateDailyCalories(state.profile);
  }

  function todayCalories() {
    return state.meals.reduce((sum, meal) => sum + meal.calories, 0);
  }

  function renderMeals() {
    mealListEl.innerHTML = "";
    const template = document.querySelector("#meal-item-template");

    state.meals.forEach((meal, idx) => {
      const node = template.content.firstElementChild.cloneNode(true);
      node.querySelector(".meal-name").textContent = meal.name;
      node.querySelector(".meal-calories").textContent = `${meal.calories} kcal`;
      node.querySelector("button").addEventListener("click", () => {
        state.meals.splice(idx, 1);
        persistAndRender();
      });
      mealListEl.appendChild(node);
    });
  }

  function renderSummary() {
    const target = currentTargetCalories();
    const eaten = todayCalories();
    todayCaloriesEl.textContent = String(eaten);
    remainingCaloriesEl.textContent = String(Math.max(0, target - eaten));

    if (target > 0) {
      recommendationEl.textContent = `AI recommendation: ${target} kcal/day (model bias ${Math.round(model.bias)} kcal).`;
      modelStateEl.textContent = `Model calibration bias: ${Math.round(model.bias)} kcal`;
    } else {
      recommendationEl.textContent = "Create your profile to get AI calorie recommendations.";
      modelStateEl.textContent = "Model calibration bias: 0 kcal";
    }
  }

  function hydrateProfileForm() {
    if (!state.profile) return;
    for (const [key, value] of Object.entries(state.profile)) {
      const input = document.querySelector(`#${key}`);
      if (input) input.value = value;
    }
  }

  function persistAndRender() {
    state.model.bias = model.bias;
    saveState(state);
    renderMeals();
    renderSummary();
  }

  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const profile = {
      age: Number(document.querySelector("#age").value),
      sex: document.querySelector("#sex").value,
      height: Number(document.querySelector("#height").value),
      weight: Number(document.querySelector("#weight").value),
      activity: document.querySelector("#activity").value,
      goal: document.querySelector("#goal").value,
    };

    if (Object.values(profile).some((value) => value === "" || Number.isNaN(value))) {
      recommendationEl.textContent = "Please complete all profile fields with valid values.";
      return;
    }

    state.profile = profile;
    persistAndRender();
  });

  mealForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = sanitizeText(document.querySelector("#foodName").value);
    const calories = Number(document.querySelector("#foodCalories").value);

    if (!name || Number.isNaN(calories) || calories < 1) {
      return;
    }

    state.meals.push({ name, calories: Math.round(calories) });
    mealForm.reset();
    persistAndRender();
  });

  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const weeklyCalories = Number(document.querySelector("#weeklyCalories").value);
    const weightChange = Number(document.querySelector("#weightChange").value);

    if (Number.isNaN(weeklyCalories) || Number.isNaN(weightChange)) {
      return;
    }

    model.applyFeedback(weeklyCalories, weightChange);
    persistAndRender();
  });

  hydrateProfileForm();
  persistAndRender();
}

document.addEventListener("DOMContentLoaded", createApp);
