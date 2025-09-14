-- SCHEMA ONLY: Remove psql meta-commands and split for Supabase SQL Editor

-- EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;
COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';

-- ENUMS
CREATE TYPE public.users_role_enum AS ENUM ('superadmin', 'admin', 'user');

-- TABLES
CREATE TABLE public.appointment_entity (
    appointment_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    concerns character varying NOT NULL,
    additional_notes character varying NOT NULL,
    status character varying DEFAULT 'submited'::character varying NOT NULL,
    payment character varying DEFAULT 'UNPAID'::character varying NOT NULL,
    "appointmentDate" timestamp without time zone NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "patientPatientId" uuid,
    PRIMARY KEY (appointment_id)
);

CREATE TABLE public.billing (
    subtotal numeric(10,2) NOT NULL,
    tax numeric(10,2) DEFAULT '0'::numeric NOT NULL,
    total numeric(10,2) NOT NULL,
    "isPaid" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "appointmentAppointmentId" uuid,
    "patientPatientId" uuid,
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE public.billing_item (
    id integer NOT NULL,
    description character varying NOT NULL,
    amount numeric(10,2) NOT NULL,
    "billingId" uuid,
    PRIMARY KEY (id)
);

CREATE SEQUENCE public.billing_item_id_seq START WITH 1 INCREMENT BY 1;
ALTER TABLE public.billing_item ALTER COLUMN id SET DEFAULT nextval('public.billing_item_id_seq');

CREATE TABLE public.otps (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    email character varying,
    "phoneNumber" character varying,
    "codeHash" character varying NOT NULL,
    channel character varying NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    "isUsed" boolean DEFAULT false NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE public.patient_entity (
    name character varying NOT NULL,
    "user" character varying NOT NULL,
    phone_number bigint NOT NULL,
    email character varying NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    patient_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    PRIMARY KEY (patient_id)
);

CREATE TABLE public.sessions (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    token character varying(500),
    "userId" uuid NOT NULL,
    "expiresAt" timestamp without time zone NOT NULL,
    "ipAddress" character varying(45),
    "userAgent" text,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE public.slot (
    id integer NOT NULL,
    "timeSlot" character varying NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "isBooked" boolean DEFAULT false NOT NULL,
    PRIMARY KEY (id)
);

CREATE SEQUENCE public.slot_id_seq START WITH 1 INCREMENT BY 1;
ALTER TABLE public.slot ALTER COLUMN id SET DEFAULT nextval('public.slot_id_seq');

CREATE TABLE public.users (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(100) NOT NULL,
    "phoneNumber" character varying,
    email character varying,
    "isOtpVerified" boolean DEFAULT false NOT NULL,
    role public.users_role_enum DEFAULT 'user'::public.users_role_enum NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    PRIMARY KEY (id),
    UNIQUE ("phoneNumber"),
    UNIQUE (email)
);

-- Foreign keys and constraints can be added after data import if needed.
