import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router';
import { NewPasswordField } from '../../components/Field.jsx';
import { FormCard } from '../../components/FormCard.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { readFields } from '../../utils/forms.js';

export const ResetPassword = () => {
  const navigate = useNavigate();
  const { token } = useParams();
  const [resetPassword, isPending] = useAction(api.useResetPasswordMutation());

  const submit = async form => {
    const { password, confirmPassword } = readFields(form);
    if (password !== confirmPassword) {
      toast.error('The passwords do not match');
      return;
    }
    if (await resetPassword({ token, password })) navigate('/login');
  };

  return (
    <FormCard
      title="New password"
      submitLabel="Set password"
      isPending={isPending}
      onSubmit={submit}
    >
      <NewPasswordField label="New password" />
      <NewPasswordField
        label="Repeat new password"
        name="confirmPassword"
        hint={undefined}
      />
    </FormCard>
  );
};
