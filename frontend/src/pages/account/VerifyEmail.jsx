import { useNavigate, useParams } from 'react-router';
import { FormCard } from '../../components/FormCard.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';

export const VerifyEmail = () => {
  const navigate = useNavigate();
  const { token } = useParams();
  const [verifyEmail, isPending] = useAction(api.useVerifyEmailMutation());

  const submit = async () => {
    if (await verifyEmail(token)) navigate('/login');
  };

  return (
    <FormCard
      title="Verify email"
      submitLabel="Verify"
      isPending={isPending}
      onSubmit={submit}
    >
      <p>Press the button to confirm that this email address is yours.</p>
    </FormCard>
  );
};
