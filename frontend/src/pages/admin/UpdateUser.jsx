import { useNavigate, useParams } from 'react-router';
import { Field } from '../../components/Field.jsx';
import { FormCard } from '../../components/FormCard.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { readFields } from '../../utils/forms.js';

export const UpdateUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [updateUser, isPending] = useAction(api.useUpdateUserMutation());

  const submit = async form => {
    if (await updateUser({ id, ...readFields(form) })) navigate('/admin/users');
  };

  return (
    <QueryState query={api.useGetUserQuery(id)}>
      {user => (
        <FormCard
          title="Edit user"
          submitLabel="Save"
          isPending={isPending}
          onSubmit={submit}
        >
          <Field
            label="Name"
            name="name"
            maxLength={30}
            defaultValue={user.name}
            required
          />
          <Field
            label="Email"
            name="email"
            type="email"
            defaultValue={user.email}
            required
          />
          <Field as="select" label="Role" name="role" defaultValue={user.role}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </Field>
        </FormCard>
      )}
    </QueryState>
  );
};
