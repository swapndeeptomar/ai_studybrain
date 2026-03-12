import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

// Helper to dynamically load the Razorpay script
const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => {
            resolve(true);
        };
        script.onerror = () => {
            resolve(false);
        };
        document.body.appendChild(script);
    });
};

export const useRazorpay = () => {
    const { fetchUser, updateUser, isAuthenticated } = useAuth();
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState(null);

    const processPayment = useCallback(async (planType) => {
        if (!isAuthenticated) {
            setError('Please login to continue with the purchase.');
            return false;
        }

        setIsProcessing(true);
        setError(null);

        try {
            // 1. Load Razorpay script
            const res = await loadRazorpayScript();
            if (!res) {
                throw new Error('Razorpay SDK failed to load. Are you online?');
            }

            // 2. Create an order on our backend
            const orderResponse = await api.post('/users/billing/create-order/', {
                plan_type: planType
            });

            // Expected response: { order_id, amount, currency, key_id }
            const { order_id, amount, currency, key_id } = orderResponse.data;

            // 3. Setup Razorpay options
            const options = {
                key: key_id,
                amount: amount,
                currency: currency,
                name: 'AI Study Brain',
                description: `Upgrade to ${planType} Plan`,
                order_id: order_id,
                handler: async function (response) {
                    try {
                        // 4. Verify payment on our backend
                        const verifyData = {
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature
                        };

                        const verifyRes = await api.post('/users/billing/verify-payment/', verifyData);

                        // 5. Instantly refresh user data in the UI
                        if (verifyRes.data && verifyRes.data.plan) {
                            updateUser({
                                subscription_plan: verifyRes.data.plan,
                                credits: verifyRes.data.new_balance
                            });
                        }

                        await fetchUser(); // Ensure fully synced with backend
                        setIsProcessing(false);

                        // Optional: Show success toast or alert here
                        alert('Payment successful! Your credits have been updated.');
                    } catch (verifyError) {
                        console.error('Payment Verification Failed', verifyError);
                        setError(verifyError.response?.data?.error || 'Payment verification failed.');
                        setIsProcessing(false);
                    }
                },
                modal: {
                    ondismiss: function () {
                        setIsProcessing(false);
                    }
                },
                theme: {
                    color: '#2563eb' // tailwind blue-600
                }
            };

            const paymentObject = new window.Razorpay(options);

            paymentObject.on('payment.failed', function (response) {
                console.error('Payment Failed', response.error);
                setError(response.error.description);
                setIsProcessing(false);
            });

            paymentObject.open();

        } catch (err) {
            console.error('Checkout error:', err);
            setError(err.message || 'An error occurred during checkout.');
            setIsProcessing(false);
            return false;
        }
    }, [isAuthenticated, fetchUser, updateUser]);

    return {
        processPayment,
        isProcessing,
        error
    };
};
