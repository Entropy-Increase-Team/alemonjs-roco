import type { WeGameBindingListCardData } from '@src/model/wegameAccount';
import React from 'react';
import AccountSheet from './AccountSheet';
export default function WeGameBindingListCard({ data }: { data: WeGameBindingListCardData }) {
  return <AccountSheet data={data} />;
}
