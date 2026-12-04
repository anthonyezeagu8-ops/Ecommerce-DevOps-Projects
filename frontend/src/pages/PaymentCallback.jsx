import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import { paymentApi } from '../api/paymentApi';
import { getErrorMessage } from '../api/apiClient';
import Spinner from '../components/Spinner';

export default function PaymentCallback() {
  const [searchParams] = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('trxref');
  const [status, setStatus] = useState('verifying'); // verifying | success | failed
  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    if (!reference) {
      setStatus('failed');
      setMessage('No payment reference was provided.');
      return;
    }

    paymentApi
      .verify(reference)
      .then((res) => {
        const payment = res.data;
        if (payment.status === 'success') {
          setStatus('success');
          setOrderId(payment.order?._id || payment.order);
        } else {
          setStatus('failed');
          setMessage('Payment was not successful. If you were charged, please contact support.');
        }
      })
      .catch((err) => {
        setStatus('failed');
        setMessage(getErrorMessage(err));
      });
  }, [reference]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 py-12 text-center">
      <Helmet>
        <title>Payment status — Marketside</title>
      </Helmet>

      {status === 'verifying' && (
        <>
          <Spinner size={36} />
          <p className="mt-4 text-sm text-ink-500">Confirming your payment…</p>
        </>
      )}

      {status === 'success' && (
        <>
          <CheckCircle2 size={48} className="text-market-600" />
          <h1 className="mt-4 font-display text-2xl text-ink-900">Payment successful</h1>
          <p className="mt-2 text-sm text-ink-500">Your order has been confirmed. We'll email you once it ships.</p>
          <Link to={orderId ? `/account/orders/${orderId}` : '/account/orders'} className="btn btn-primary mt-6">
            View order
          </Link>
        </>
      )}

      {status === 'failed' && (
        <>
          <XCircle size={48} className="text-clay-600" />
          <h1 className="mt-4 font-display text-2xl text-ink-900">Payment not confirmed</h1>
          <p className="mt-2 text-sm text-ink-500">{message}</p>
          <Link to="/account/orders" className="btn btn-secondary mt-6">
            Go to my orders
          </Link>
        </>
      )}
    </div>
  );
}
