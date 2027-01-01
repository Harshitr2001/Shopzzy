import { DataTable } from '../../components/DataTable.jsx';
import { PageTitle } from '../../components/PageTitle.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { RowActions } from '../../components/RowActions.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useSession } from '../../hooks/useSession.js';
import { api } from '../../store/api.js';
import { formatDate } from '../../utils/format.js';

const columns = [
  { label: 'Name', value: user => user.name },
  { label: 'Email', value: user => user.email },
  { label: 'Role', value: user => user.role },
  {
    label: 'Joined',
    value: user => user.createdAt,
    render: user => formatDate(user.createdAt),
  },
];

export const Users = () => {
  const { user: currentUser } = useSession();
  const [deleteUser] = useAction(api.useDeleteUserMutation());

  return (
    <>
      <PageTitle>All users</PageTitle>
      <QueryState query={api.useGetUsersQuery()}>
        {users => (
          <DataTable
            columns={columns}
            rows={users}
            emptyText="There are no users yet."
            actions={user => (
              <RowActions
                name={user.name}
                editPath={`/admin/user/${user._id}`}
                warning="The account will be removed. Orders and reviews of this person stay."
                onDelete={
                  user._id === currentUser._id
                    ? undefined
                    : () => deleteUser(user._id)
                }
              />
            )}
          />
        )}
      </QueryState>
    </>
  );
};
