import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/(company)/company/$companyId')({
    component: RouteComponent,
    loader: async ({ params }) => {
        return {
            id: params.companyId,
        };
    },
});

function RouteComponent() {
    const { id } = Route.useLoaderData();
    return <div>Hello "/company/{id}"!</div>;
}
