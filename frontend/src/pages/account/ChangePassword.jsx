import { useNavigate } from 'react-router';
import { Field, NewPasswordField } from '../../components/Field.jsx';
import { FormCard } from '../../components/FormCard.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { readFields } from '../../utils/forms.js';

export const ChangePassword = () => {
  const navigate = useNavigate();
  const [changePassword, isPending] = useAction(
    api.useChangePasswordMutation()
  );

  const submit = async form => {
    if (await changePassword(readFields(form))) navigate('/me');
  };

  return (
    <FormCard
      title="Change password"
      submitLabel="Change password"
      isPending={isPending}
      onSubmit={submit}
    >
      <Field
        label="Old password"
        name="oldPassword"
        type="password"
        autoComplete="current-password"
        required
      />
      <NewPasswordField label="New password" />
    </FormCard>
  );
};
