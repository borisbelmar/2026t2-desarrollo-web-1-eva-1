import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import { engine } from 'express-handlebars';
import { router } from './routes';
import { apiRouter } from './routes/api';
import { attachUser } from './middleware/auth';

const app = express();

app.engine('.hbs', engine({ extname: '.hbs' }));
app.set('view engine', '.hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(attachUser);

app.use(router);
app.use('/api', apiRouter);

export default app;
