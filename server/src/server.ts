import app from "./app.js";

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`🌾 AgriAdvisor AI Server is running on port ${PORT}`);
  console.log(`🌐 API base: http://localhost:${PORT}/api`);
  console.log(`===================================================`);
});
