import { Link } from 'react-router';
import { PageTitle } from '../../components/PageTitle.jsx';
import { UserAvatar } from '../../components/UserAvatar.jsx';
import { useSession } from '../../hooks/useSession.js';
import { formatDate } from '../../utils/format.js';

export const Profile = () => {
  const { user } = useSession();

  return (
    <>
      <PageTitle>My profile</PageTitle>
      <section className="card">
        <div className="card-body p-4 d-flex flex-wrap gap-4 align-items-center">
          <UserAvatar user={user} size={128} />
          <dl className="flex-grow-1 mb-0">
            <dt className="text-secondary fw-normal">Name</dt>
            <dd className="text-break">{user.name}</dd>
            <dt className="text-secondary fw-normal">Email</dt>
            <dd className="text-break">{user.email}</dd>
            <dt className="text-secondary fw-normal">Joined on</dt>
            <dd className="mb-0">{formatDate(user.createdAt)}</dd>
          </dl>
          <div className="d-grid gap-2">
            <Link to="/me/update" className="btn btn-primary">
              Edit profile
            </Link>
            <Link to="/orders/me" className="btn btn-outline-secondary">
              My orders
            </Link>
            <Link to="/password/update" className="btn btn-outline-secondary">
              Change password
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
