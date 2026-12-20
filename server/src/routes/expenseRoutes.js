const router = require('express').Router();
const c = require('../controllers/expenseController');

router.get('/summary', c.getSummary); // must be declared before '/:id'
router.route('/').get(c.getExpenses).post(c.createExpense);
router.route('/:id').put(c.updateExpense).delete(c.deleteExpense);

module.exports = router;
