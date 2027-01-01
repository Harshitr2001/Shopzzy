import { useNavigate } from 'react-router';
import { Field } from '../../components/Field.jsx';
import { FormCard } from '../../components/FormCard.jsx';
import { ImageField } from '../../components/ImageField.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useSession } from '../../hooks/useSession.js';
import { api } from '../../store/api.js';
import { readFormData } from '../../utils/forms.js';

export const UpdateProfile = () => {
  const navigate = useNavigate();
  const { user } = useSession();
  const [updateProfile, isPending] = useAction(api.useUpdateProfileMutation());

  const submit = async form => {
    if (await updateProfile(readFormData(form))) navigate('/me');
  };

  return (
    <FormCard
      title="Edit profile"
      submitLabel="Save"
      isPending={isPending}
      onSubmit={submit}
    >
      <Field
        label="Name"
        name="name"
        autoComplete="name"
        maxLength={30}
        defaultValue={user.name}
        required
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        hint="A new address is used after you open the link we send to it."
        defaultValue={user.email}
        required
      />
      <ImageField label="New picture (optional)" name="avatar" />
    </FormCard>
  );
};
