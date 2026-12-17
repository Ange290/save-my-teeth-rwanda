import app from './app';
import { env } from './config/env';

app.listen(env.PORT, () => {
  console.log(`Server running at http://localhost:${env.PORT}`);
  console.log(`API docs at http://localhost:${env.PORT}/api/docs`);
});
