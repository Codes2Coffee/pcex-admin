import { Breadcrumbs, Anchor, Text } from '@mantine/core';
import { Link, useLocation } from 'react-router';

const DynamicBreadcrumbs = () => {
  const location = useLocation();

  const cleanPathname = location.pathname.split('?')[0].split('#')[0];

  const pathnames = cleanPathname.split('/').filter(Boolean);

  const breadcrumbs = pathnames.map((_, index) => {
    const to = `/${pathnames.slice(0, index + 1).join('/')}`;
    const label = _;

    return (
      <Anchor
        key={to}
        component={Link}
        to={to}
        c={index === pathnames.length - 1 ? 'dimmed' : 'phBlue.9'}
        size="sm"
      >
        {label.charAt(0).toUpperCase() + label.slice(1).replace(/-/g, ' ')}
      </Anchor>
    );
  });

  return (
    <Breadcrumbs separator={<Text size="xs">▶</Text>} separatorMargin="md">
      <Anchor component={Link} to="/" size="sm">
        Dashboard
      </Anchor>
      {breadcrumbs}
    </Breadcrumbs>
  );
};

export default DynamicBreadcrumbs;
