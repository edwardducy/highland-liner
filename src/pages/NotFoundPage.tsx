import { PageMessage } from "../components/PageMessage";
import { PageTitle } from "../components/PageTitle";

export function NotFoundPage() {
  return (
    <>
      <PageTitle title="Page not found" />
      <PageMessage title="Page not found">This page doesn't exist.</PageMessage>
    </>
  );
}
