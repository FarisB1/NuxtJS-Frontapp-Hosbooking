export interface ApiResult<T> {
    success: boolean;
    data?: T;
    message?: string;
}

export interface ApiResultWithIndex<T> extends ApiResult<T> {
    errorIndex?: string;
}

export interface Amenity {
    id: number;
    name: string;
    image: string;
    url: string;
}

export interface ReservationCustomer {
    id: string;
    title: string;
    company: string;
    firstName: string;
    lastName: string;
    name: string;
    email: string;
    secondaryEmail: string;
    dialCode: string;
    contactNumber: string;
    street: string;
    city: string;
    postalCode: string;
    country: string;
    countryName: string;
    state: string;
    province: string;
    totalBookings: string;
    status: string;
    uid: string;
    accountNumber: string;
    taxReceiverCode: string;
    type: number;
    commission: string;
    dob: string;
    gender: string;
}
