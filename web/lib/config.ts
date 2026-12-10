export const APP_NAME = "GlucoVibe";

export const MODEL = {
  threshold: 0.6283713579177856,
  nData: 1_216_444,
  nPositive: 172_609,
  prevalence: 14.19,
  rocAuc: 0.8131281722587431,
  prAuc: 0.4004625215301917,
  recall: 0.6269335496205318,
  precision: 0.3512219661809094,
  accuracy: 0.7827357587067233,
  f1: 0.4502205025794641,
  trainRows: 973_155,
  testRows: 243_289,
  positivesTest: 34_522,
  detectedTest: 21_643,
  falseNegative: 12_879,
  falsePositive: 39_979,
  years: "2021–2024",
};

export const THRESHOLD_LOG_ODDS = Math.log(
  MODEL.threshold / (1 - MODEL.threshold)
);

export const LINKS = {
  facilities:
    "https://www.google.com/maps/search/rumah+sakit+atau+klinik+terdekat",
};
