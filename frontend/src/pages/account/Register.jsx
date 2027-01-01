import { Link, useLocation, useNavigate } from 'react-router';
import { Field, NewPasswordField } from '../../components/Field.jsx';
import { FormCard } from '../../components/FormCard.jsx';
import { ImageField } from '../../components/ImageField.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { readFormData } from '../../utils/forms.js';

export const Register = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [register, isPending] = useAction(api.useRegisterMutation());

  const submit = async form => {
    if (await register(readFormData(form))) navigate('/login', { state });
  };

  return (
    <FormCard
      title="Register"
      submitLabel="Create account"
      isPending={isPending}
      onSubmit={submit}
      footer={
        <Link to="/login" state={state}>
          Already have an account? Login
        </Link>
      }
    >
      <Field
        label="Name"
        name="name"
        autoComplete="name"
        maxLength={30}
        required
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <NewPasswordField label="Password" />
      <ImageField label="Picture (optional)" name="avatar" />
    </FormCard>
  );
};
