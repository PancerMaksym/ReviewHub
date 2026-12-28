import * as React from "react";
import { getCurrentUser } from '@/lib/auth/get-current-user';

export default async function ProfilePage() {
  const user = await getCurrentUser();
  console.log("User: ",user)
  if(!user) return (<div>Error</div>)
  return (
      <div>{user.name}</div>
  );
}
