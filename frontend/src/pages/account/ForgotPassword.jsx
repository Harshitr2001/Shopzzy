import { Link } from 'react-router';
import { Field } from '../../components/Field.jsx';
import { FormCard } from '../../components/FormCard.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { readFields } from '../../utils/forms.js';

export const ForgotPassword = () => {
  const [sendLink, isPending] = useAction(api.useForgotPasswordMutation());

  return (
    <FormCard
      title="Forgot password"
      submitLabel="Send reset link"
      isPending={isPending}
      onSubmit={form => sendLink(readFields(form))}
      footer={<Link to="/login">Back to login</Link>}
    >
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
    </FormCard>
  );
};
