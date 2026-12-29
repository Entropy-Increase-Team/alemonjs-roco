import type { RocomAccountsCardData } from '@src/model/rocomAccount';
import React from 'react';
import AccountSheet from './AccountSheet';
export default function RocomAccountListCard({ data }: { data: RocomAccountsCardData }) {
  return <AccountSheet data={data} />;
}
