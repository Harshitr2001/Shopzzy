import { Link, useLocation } from 'react-router';
import { Field } from '../../components/Field.jsx';
import { FormCard } from '../../components/FormCard.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { readFields } from '../../utils/forms.js';

// After a login the GuestOnly route guard sends the user on.
export const Login = () => {
  const { state } = useLocation();
  const [login, isPending] = useAction(api.useLoginMutation());

  return (
    <FormCard
      title="Login"
      submitLabel="Login"
      isPending={isPending}
      onSubmit={form => login(readFields(form))}
      footer={
        <>
          <Link to="/register" state={state}>
            New here? Register
          </Link>
          <Link to="/password/forgot">Forgot password?</Link>
        </>
      }
    >
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
    </FormCard>
  );
};
