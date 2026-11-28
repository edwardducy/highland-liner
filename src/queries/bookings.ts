import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BookingLookupResponse, CreateBookingRequest } from "#shared/schemas";
import { client } from "@/api";
import { tripSeatsQueryOptions } from "@/queries/trips";

export class BookingNotFoundError extends Error {}

export function bookingQueryOptions(reference: string, contactEmail: string) {
  return queryOptions({
    queryKey: ["booking", reference, contactEmail],
    queryFn: () => fetchBooking(reference, contactEmail),
  });
}

export function useBooking(reference: string, contactEmail: string) {
  return useQuery(bookingQueryOptions(reference, contactEmail));
}

async function fetchBooking(
  reference: string,
  contactEmail: string,
): Promise<BookingLookupResponse> {
  const response = await client.api.bookings[":reference"].$get({
    param: { reference },
    query: { contact_email: contactEmail },
  });

  if (response.status === 404 || response.status === 400) {
    throw new BookingNotFoundError("We couldn't find a booking with that reference and email.");
  }

  if (!response.ok) {
    throw new Error("Couldn't load your booking. Check your connection.");
  }

  return response.json();
}

export function useCreateBooking(tripId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateBookingRequest) => {
      const response = await client.api.bookings.$post({ json: request });

      if (!response.ok) {
        throw new Error(await readErrorMessage(response));
      }

      const body = await response.json();
      return body.reference;
    },
    onError: () =>
      queryClient.invalidateQueries({ queryKey: tripSeatsQueryOptions(tripId).queryKey }),
  });
}

export function usePayBooking(reference: string, contactEmail: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await client.api.bookings[":reference"].payment.$post({
        param: { reference },
        json: { contact_email: contactEmail },
      });

      if (!response.ok) {
        throw new Error(await readErrorMessage(response));
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: bookingQueryOptions(reference, contactEmail).queryKey,
      }),
  });
}

async function readErrorMessage(response: { json: () => Promise<unknown> }): Promise<string> {
  try {
    const body: unknown = await response.json();

    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }
  } catch {
    // Non-JSON error response (e.g. proxy or gateway error).
  }

  return "Something went wrong";
}
