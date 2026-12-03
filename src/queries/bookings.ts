import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BookingLookupResponse, CreateBookingRequest, PaymentMethod } from "#shared/schemas";
import { client } from "@/api";
import { tripSeatsQueryOptions } from "@/queries/trips";

export class BookingNotFoundError extends Error {}

export class ApiError extends Error {
  readonly code: string | undefined;

  constructor(message: string, code: string | undefined) {
    super(message);
    this.code = code;
  }
}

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
        throw await readApiError(response);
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
    mutationFn: async (paymentMethod: PaymentMethod) => {
      const response = await client.api.bookings[":reference"].payment.$post({
        param: { reference },
        json: { contact_email: contactEmail, payment_method: paymentMethod },
      });

      if (!response.ok) {
        throw await readApiError(response);
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: bookingQueryOptions(reference, contactEmail).queryKey,
      }),
  });
}

export function useCancelBooking(reference: string, contactEmail: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await client.api.bookings[":reference"].cancel.$post({
        param: { reference },
        json: { contact_email: contactEmail },
      });

      if (!response.ok) {
        throw await readApiError(response);
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: bookingQueryOptions(reference, contactEmail).queryKey,
      }),
  });
}

async function readApiError(response: { json: () => Promise<unknown> }): Promise<ApiError> {
  try {
    const body: unknown = await response.json();

    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      const code = "code" in body && typeof body.code === "string" ? body.code : undefined;
      return new ApiError(body.error, code);
    }
  } catch {
    // Non-JSON error response (e.g. proxy or gateway error).
  }

  return new ApiError("Something went wrong", undefined);
}
