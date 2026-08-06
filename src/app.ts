import path from 'node:path';
import express from 'express';
import { engine } from 'express-handlebars';
import { router } from './routes';
import { apiRouter } from './routes/api';

const app = express();

app.engine('.hbs', engine({ extname: '.hbs' }));
app.set('view engine', '.hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(router);
app.use('/api', apiRouter);

export default app;
