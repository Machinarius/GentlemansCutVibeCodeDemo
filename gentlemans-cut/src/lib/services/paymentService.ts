export const paymentService = {
  async processPayment(params: { cardNumber: string; amount: number }) {
    await new Promise((resolve) => setTimeout(resolve, 5000));

    if (params.cardNumber === '1111111111111111') {
      return {
        success: false,
        error: 'CARD_DECLINED',
        transactionId: null,
      };
    }

    return {
      success: true,
      transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  },
};
