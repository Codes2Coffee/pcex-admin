import React from 'react';
import { Breadcrumbs, Anchor, Text } from '@mantine/core';
import { Link, useLocation } from 'react-router';

const DynamicBreadcrumbs = () => {
  const location = useLocation();

  // Get pathnames from the current location
  const pathnames = location.pathname.split('/').filter(Boolean);

  const breadcrumbs = pathnames.map((_, index) => {
    const to = `/${pathnames.slice(0, index + 1).join('/')}`;
    const label = _;

    return (
      <Anchor
        key={to}
        component={Link}
        to={to}
        c={index === pathnames.length - 1 ? 'dimmed' : 'blue'}
        size="sm"
      >
        {label.charAt(0).toUpperCase() + label.slice(1).replace(/-/g, ' ')}{' '}
        {/* Format labels */}
      </Anchor>
    );
  });

  // Add "Home" as the first breadcrumb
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
