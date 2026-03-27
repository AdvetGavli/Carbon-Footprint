exports.calculateCarbon = (value) => {
  const emissionFactor = 0.21;
  return value * emissionFactor;
};