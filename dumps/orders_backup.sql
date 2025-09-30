--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5

-- Started on 2025-09-28 19:14:42

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 217 (class 1259 OID 33133)
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id uuid NOT NULL,
    customer_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    status text DEFAULT 'PENDING'::text NOT NULL
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 33142)
-- Name: outbox; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.outbox (
    id bigint NOT NULL,
    exchange text NOT NULL,
    routing_key text NOT NULL,
    payload jsonb NOT NULL,
    headers jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.outbox OWNER TO postgres;

--
-- TOC entry 218 (class 1259 OID 33141)
-- Name: outbox_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.outbox_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.outbox_id_seq OWNER TO postgres;

--
-- TOC entry 4916 (class 0 OID 0)
-- Dependencies: 218
-- Name: outbox_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.outbox_id_seq OWNED BY public.outbox.id;


--
-- TOC entry 220 (class 1259 OID 33152)
-- Name: processed_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.processed_messages (
    message_id uuid NOT NULL,
    processed_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.processed_messages OWNER TO postgres;

--
-- TOC entry 4752 (class 2604 OID 33145)
-- Name: outbox id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.outbox ALTER COLUMN id SET DEFAULT nextval('public.outbox_id_seq'::regclass);


--
-- TOC entry 4907 (class 0 OID 33133)
-- Dependencies: 217
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, customer_id, created_at, status) FROM stdin;
a60cdbe4-8cd0-431a-91e9-e4517f4a038f	207296435	2025-09-27 22:37:01.597515+03	FULFILLED
\.


--
-- TOC entry 4909 (class 0 OID 33142)
-- Dependencies: 219
-- Data for Name: outbox; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.outbox (id, exchange, routing_key, payload, headers, created_at) FROM stdin;
\.


--
-- TOC entry 4910 (class 0 OID 33152)
-- Dependencies: 220
-- Data for Name: processed_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.processed_messages (message_id, processed_at) FROM stdin;
\.


--
-- TOC entry 4917 (class 0 OID 0)
-- Dependencies: 218
-- Name: outbox_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.outbox_id_seq', 108, true);


--
-- TOC entry 4756 (class 2606 OID 33140)
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- TOC entry 4759 (class 2606 OID 33150)
-- Name: outbox outbox_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.outbox
    ADD CONSTRAINT outbox_pkey PRIMARY KEY (id);


--
-- TOC entry 4761 (class 2606 OID 33157)
-- Name: processed_messages processed_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.processed_messages
    ADD CONSTRAINT processed_messages_pkey PRIMARY KEY (message_id);


--
-- TOC entry 4757 (class 1259 OID 33151)
-- Name: idx_outbox_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_outbox_created ON public.outbox USING btree (created_at);


-- Completed on 2025-09-28 19:14:42

--
-- PostgreSQL database dump complete
--

