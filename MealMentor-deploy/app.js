const express = require('express');
const fs = require('fs');
const path = require('path');
const passport = require('passport');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const expressHbs = require('express-handlebars');
const { ValidationError } = require('express-validation');
const { HostNotFoundError } = require('sequelize');
const multer = require('multer');
const fileUpload = require('express-fileupload');
const bodyParser = require('body-parser');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const util = require('util');

const logFile = fs.createWriteStream('auth.log', { flags: 'a' });
const logStdout = process.stdout;

console.log = function() {
    logFile.write(util.format.apply(null, arguments) + '\n');
    logStdout.write(util.format.apply(null, arguments) + '\n');
};

require('dotenv').config();

const app = express();
const PORT = process.env.PORT

app.use(passport.initialize());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(fileUpload());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use('/auth', authRoutes);
multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'public/images'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

app.use(cors({
    origin: 'https://localhost:5000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    next();
});

app.use('/images', express.static(path.join(__dirname, 'public/images')));

app.set('views', path.join(__dirname, 'views'));
app.engine('hbs', expressHbs.engine({
    extname: 'hbs',
    defaultLayout: 'layout',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials')
}));
app.set('view engine', 'hbs');
  
app.use(morgan(':method :url :status :res[content-length] - :response-time ms', {
    stream: fs.createWriteStream(path.join(__dirname, 'access.log'), { flags: 'a' })
}))

app.use('/', require('./routes/index'));
app.use('/', require('./routes/auth'));
app.use('/meals', require('./routes/meals'));
app.use('/categories', require('./routes/categories'));
app.use('/recipes', require('./routes/recipes'));
app.use('/ingredients', require('./routes/ingredients'));
app.use('/saved', require('./routes/saved'));
app.use('/admin', require('./routes/admin'));
app.use('/userRecipes', require('./routes/userRecipes'));

app.use((req, res, next) => {
    res.status(404).render('error', {message: '404 Not found', isNoHeaderPage: true});
});

app.use((error, req, res, next) => {
    console.log('!!!!!!', error);
    if (error instanceof ValidationError) {
        const detailSource = error.details.body || error.details.query || error.details.params;
        const message = detailSource && detailSource[0] ? detailSource[0].message : 'Ошибка валидации';
        return res.status(error.statusCode).json({ error: message });
    }
    if (error instanceof HostNotFoundError) {
        console.log(error);
        return res.render('error', {statusCode: '500', message: 'Turn on the Internet!', isNoHeaderPage: true});
    }
    if (!error.statusCode) error.statusCode = 500;
    res.status(error.statusCode).json({ error: error.error || 'Internal Server Error' });
});

/*app.listen(5000, () => {
    console.log(`Сервер запущен на http://localhost:5000`);
});*/

module.exports = app;