var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var policy = require('cors');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/userRoute');
var siteToken = require('./routes/siteToken');
var transactionsRouter = require('./routes/transactionRoute')
var subscriptionsRouter = require('./routes/subscriptionRoute')
var chatRouter = require('./routes/chatsRoute')
var messagesRouter = require('./routes/messagesRoute')
var participantsRouter = require('./routes/participantsRoute')

var app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(policy({
  origin: 'http://localhost:4444',
  credentials: true
}));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/site', siteToken);
app.use('/transactions', transactionsRouter);
app.use('/subscriptions', subscriptionsRouter)
app.use('/chats', chatRouter);
app.use('/messages', messagesRouter);
app.use('/participants', participantsRouter);

app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
