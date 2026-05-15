import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
{
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },

    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true
    },

    amount: {
        type: Number,
        required: true
    },

    paymentType: {
        type: String,
        enum: [
            'Cash',
            'UPI',
            'Card',
            'Bank Transfer'
        ],
        required: true
    },

    status: {
        type: String,
        enum: [
            'Pending',
            'Paid',
            'Partial',
            'Failed',
            'Refunded'
        ],
        default:'Pending'
    },

    transactionId:{
        type:String
    }

},
{
    timestamps:true
});

export default mongoose.model(
    'Payment',
    paymentSchema
);