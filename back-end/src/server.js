import { app } from "./app.js";
import { setup } from "./setup.js";

await setup();

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Bellesmo API running on http://localhost:${port}`));
