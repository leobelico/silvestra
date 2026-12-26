import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_piezas_estado" AS ENUM('unica', 'disponible', 'encargo', 'vendida');
  CREATE TYPE "public"."enum_piezas_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__piezas_v_version_estado" AS ENUM('unica', 'disponible', 'encargo', 'vendida');
  CREATE TYPE "public"."enum__piezas_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_colecciones_estado" AS ENUM('preparacion', 'publicada');
  CREATE TYPE "public"."enum_diario_formato" AS ENUM('entrada', 'nota', 'bitacora');
  CREATE TYPE "public"."enum_diario_categoria" AS ENUM('Inspiraciones botánicas', 'Historias de piezas', 'Experimentación y procesos', 'Bitácoras de colección', 'Materiales y naturaleza');
  CREATE TYPE "public"."enum_diario_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__diario_v_version_formato" AS ENUM('entrada', 'nota', 'bitacora');
  CREATE TYPE "public"."enum__diario_v_version_categoria" AS ENUM('Inspiraciones botánicas', 'Historias de piezas', 'Experimentación y procesos', 'Bitácoras de colección', 'Materiales y naturaleza');
  CREATE TYPE "public"."enum__diario_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_pedidos_estado" AS ENUM('pendiente', 'oxxo', 'pagado', 'expirado', 'cancelado', 'revisar');
  CREATE TYPE "public"."enum_pedidos_envio" AS ENUM('por-preparar', 'enviado', 'entregado');
  CREATE TYPE "public"."enum_exports_format" AS ENUM('csv', 'json');
  CREATE TYPE "public"."enum_exports_sort_order" AS ENUM('asc', 'desc');
  CREATE TYPE "public"."enum_exports_drafts" AS ENUM('yes', 'no');
  CREATE TYPE "public"."enum_imports_import_mode" AS ENUM('create', 'update', 'upsert');
  CREATE TYPE "public"."enum_imports_status" AS ENUM('pending', 'completed', 'partial', 'failed');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'createCollectionExport', 'createCollectionImport');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'createCollectionExport', 'createCollectionImport');
  CREATE TABLE "piezas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"nombre_cientifico" varchar,
  	"resumen" varchar,
  	"descripcion" jsonb,
  	"materiales" varchar,
  	"medidas" varchar,
  	"estado" "enum_piezas_estado" DEFAULT 'unica',
  	"precio" numeric,
  	"existencias" numeric DEFAULT 1,
  	"tiempo_encargo" varchar,
  	"pago_en_linea" boolean DEFAULT true,
  	"categoria_id" integer,
  	"coleccion_id" integer,
  	"destacada" boolean DEFAULT false,
  	"entrada_diario_id" integer,
  	"slug" varchar,
  	"orden" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_piezas_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "piezas_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_piezas_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_nombre" varchar,
  	"version_nombre_cientifico" varchar,
  	"version_resumen" varchar,
  	"version_descripcion" jsonb,
  	"version_materiales" varchar,
  	"version_medidas" varchar,
  	"version_estado" "enum__piezas_v_version_estado" DEFAULT 'unica',
  	"version_precio" numeric,
  	"version_existencias" numeric DEFAULT 1,
  	"version_tiempo_encargo" varchar,
  	"version_pago_en_linea" boolean DEFAULT true,
  	"version_categoria_id" integer,
  	"version_coleccion_id" integer,
  	"version_destacada" boolean DEFAULT false,
  	"version_entrada_diario_id" integer,
  	"version_slug" varchar,
  	"version_orden" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__piezas_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_piezas_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "colecciones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"estado" "enum_colecciones_estado" DEFAULT 'preparacion' NOT NULL,
  	"descripcion" varchar,
  	"lanzamiento" varchar,
  	"nombre_definitivo" varchar,
  	"imagen_id" integer,
  	"slug" varchar,
  	"orden" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "categorias" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"slug" varchar,
  	"orden" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "diario" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"formato" "enum_diario_formato" DEFAULT 'entrada',
  	"categoria" "enum_diario_categoria",
  	"extracto" varchar,
  	"imagen_id" integer,
  	"cuerpo" jsonb,
  	"pie_relacionado" varchar,
  	"pieza_relacionada_id" integer,
  	"slug" varchar,
  	"fecha" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_diario_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_diario_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_titulo" varchar,
  	"version_formato" "enum__diario_v_version_formato" DEFAULT 'entrada',
  	"version_categoria" "enum__diario_v_version_categoria",
  	"version_extracto" varchar,
  	"version_imagen_id" integer,
  	"version_cuerpo" jsonb,
  	"version_pie_relacionado" varchar,
  	"version_pieza_relacionada_id" integer,
  	"version_slug" varchar,
  	"version_fecha" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__diario_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "paginas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"contenido" jsonb,
  	"slug" varchar,
  	"en_pie" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_mini_url" varchar,
  	"sizes_mini_width" numeric,
  	"sizes_mini_height" numeric,
  	"sizes_mini_mime_type" varchar,
  	"sizes_mini_filesize" numeric,
  	"sizes_mini_filename" varchar,
  	"sizes_tarjeta_url" varchar,
  	"sizes_tarjeta_width" numeric,
  	"sizes_tarjeta_height" numeric,
  	"sizes_tarjeta_mime_type" varchar,
  	"sizes_tarjeta_filesize" numeric,
  	"sizes_tarjeta_filename" varchar,
  	"sizes_grande_url" varchar,
  	"sizes_grande_width" numeric,
  	"sizes_grande_height" numeric,
  	"sizes_grande_mime_type" varchar,
  	"sizes_grande_filesize" numeric,
  	"sizes_grande_filename" varchar
  );
  
  CREATE TABLE "pedidos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"estado" "enum_pedidos_estado" DEFAULT 'pendiente' NOT NULL,
  	"monto" numeric,
  	"envio" "enum_pedidos_envio" DEFAULT 'por-preparar',
  	"guia" varchar,
  	"notas" varchar,
  	"pieza_id" integer,
  	"pieza_nombre" varchar,
  	"cliente_nombre" varchar,
  	"cliente_email" varchar,
  	"cliente_telefono" varchar,
  	"cliente_direccion" varchar,
  	"reservado_hasta" timestamp(3) with time zone,
  	"modo_prueba" boolean DEFAULT true,
  	"stripe_session_id" varchar,
  	"stripe_pago" varchar,
  	"token_cancelar" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "suscriptores" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"origen" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "exports" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"format" "enum_exports_format" DEFAULT 'csv' NOT NULL,
  	"limit" numeric,
  	"page" numeric DEFAULT 1,
  	"sort" varchar,
  	"sort_order" "enum_exports_sort_order",
  	"drafts" "enum_exports_drafts" DEFAULT 'yes',
  	"collection_slug" varchar DEFAULT 'suscriptores' NOT NULL,
  	"where" jsonb DEFAULT '{}'::jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "exports_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "imports" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"collection_slug" varchar DEFAULT 'suscriptores' NOT NULL,
  	"import_mode" "enum_imports_import_mode",
  	"match_field" varchar DEFAULT 'id',
  	"status" "enum_imports_status" DEFAULT 'pending',
  	"summary_imported" numeric,
  	"summary_updated" numeric,
  	"summary_total" numeric,
  	"summary_issues" numeric,
  	"summary_issue_details" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"piezas_id" integer,
  	"colecciones_id" integer,
  	"categorias_id" integer,
  	"diario_id" integer,
  	"paginas_id" integer,
  	"media_id" integer,
  	"pedidos_id" integer,
  	"suscriptores_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "inicio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_titulo" varchar DEFAULT 'Joyería inspirada en la materia orgánica' NOT NULL,
  	"hero_texto" varchar DEFAULT 'Piezas de autor en plata 950 que preservan y reinterpretan fragmentos de la naturaleza: flores, insectos, minerales y texturas.',
  	"hero_imagen_id" integer,
  	"hero_credito" varchar DEFAULT 'Orquídea preservada en resina, detalle macro del taller',
  	"hero_boton" varchar DEFAULT 'Explorar las piezas',
  	"hero_enlace" varchar DEFAULT 'Conocer Silvestra',
  	"lanzamiento_mostrar" boolean DEFAULT true,
  	"lanzamiento_texto" varchar DEFAULT 'Estamos preparando la primera colección de Silvestra.',
  	"lanzamiento_fecha" varchar DEFAULT 'Primavera 2027',
  	"lanzamiento_enlace" varchar DEFAULT 'Avísame',
  	"piezas_titulo" varchar DEFAULT 'Piezas únicas',
  	"piezas_texto" varchar DEFAULT 'Cada pieza nace de un fragmento distinto de la naturaleza. La mayoría existe una sola vez.',
  	"piezas_boton" varchar DEFAULT 'Ver el catálogo completo',
  	"destacada_mostrar" boolean DEFAULT true,
  	"diario_titulo" varchar DEFAULT 'Diario',
  	"diario_texto" varchar DEFAULT 'Inspiraciones, historias de piezas, procesos y bitácoras.',
  	"diario_boton" varchar DEFAULT 'Leer el diario',
  	"sobre_titulo" varchar DEFAULT 'Sobre Silvestra',
  	"sobre_texto" varchar DEFAULT 'De ver con ojos curiosos lo que nos rodea, y prestar singular atención a colores, texturas y formas. Así nace Silvestra Joyería.',
  	"sobre_imagen_id" integer,
  	"sobre_boton" varchar DEFAULT 'Leer la historia',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "sobre_valores" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"texto" varchar
  );
  
  CREATE TABLE "sobre" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar DEFAULT 'Sobre Silvestra',
  	"texto" varchar DEFAULT 'De ver con ojos curiosos lo que nos rodea, y prestar singular atención a colores, texturas y formas. Así nace Silvestra Joyería; preservamos y reinterpretamos fragmentos de la naturaleza para convertirlos en piezas que puedan permanecer.',
  	"imagen_id" integer,
  	"autora_titulo" varchar DEFAULT 'Quién está detrás',
  	"autora_texto" varchar DEFAULT '[PENDIENTE: historia personal, formación y visión artística de la autora]',
  	"autora_imagen_id" integer,
  	"autora_boton" varchar DEFAULT 'Ver las piezas',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ajustes_tienda_pasos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texto" varchar NOT NULL
  );
  
  CREATE TABLE "ajustes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"contacto_whatsapp" varchar DEFAULT '524444485838',
  	"contacto_email" varchar DEFAULT 'silvestra.joyeria@gmail.com',
  	"contacto_instagram" varchar DEFAULT 'silvestra.joyeria',
  	"contacto_ubicacion" varchar DEFAULT 'Querétaro, México',
  	"contacto_nota_taller" varchar DEFAULT '[PENDIENTE: ¿visitas al taller con cita?]',
  	"tienda_envio" varchar DEFAULT 'Desde Querétaro. [PENDIENTE: costos y tiempos de envío]',
  	"tienda_nota_unica" varchar DEFAULT 'Existe una sola pieza. Queda apartada para ti mientras completas el pago.',
  	"tienda_nota_vendida" varchar DEFAULT 'Esta pieza ya se vendió y forma parte del archivo de Silvestra. Si te gusta, pregunta por piezas similares o por encargo.',
  	"catalogo_intro_colecciones" varchar DEFAULT 'Las colecciones reúnen piezas que comparten una misma observación de la naturaleza.',
  	"catalogo_intro_piezas" varchar DEFAULT 'Cada pieza parte de un fragmento natural distinto. Puedes ver todo o solo lo disponible.',
  	"catalogo_intro_archivo" varchar DEFAULT 'Las piezas vendidas no desaparecen: quedan aquí como parte del archivo de Silvestra.',
  	"catalogo_cita" varchar DEFAULT 'De ver con ojos curiosos lo que nos rodea, y prestar singular atención a colores, texturas y formas.',
  	"catalogo_lamina_id" integer,
  	"catalogo_lamina_texto" varchar DEFAULT 'Lámina: pétalos blancos preservados',
  	"catalogo_intro_diario" varchar DEFAULT 'Un cuaderno abierto: inspiraciones botánicas, historias detrás de las piezas, experimentos, bitácoras de colección y observaciones sobre materiales.',
  	"pie_suscripcion_titulo" varchar DEFAULT 'Conoce la primera colección antes que nadie',
  	"pie_suscripcion_texto" varchar DEFAULT 'Te escribimos cuando haya colección nueva, piezas únicas recién terminadas o una entrada nueva del diario. Pocas veces al año.',
  	"pie_suscripcion_gracias" varchar DEFAULT 'Listo, ya estás en la lista. Gracias por tu interés en Silvestra.',
  	"pie_descripcion" varchar DEFAULT 'Joyería artesanal de autor en plata 950, hecha en Querétaro, México.',
  	"seo_descripcion" varchar DEFAULT 'Joyería artesanal de autor en plata 950 hecha en Querétaro: piezas únicas que preservan flores, insectos, minerales y texturas de la naturaleza.',
  	"seo_imagen_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "piezas" ADD CONSTRAINT "piezas_categoria_id_categorias_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "piezas" ADD CONSTRAINT "piezas_coleccion_id_colecciones_id_fk" FOREIGN KEY ("coleccion_id") REFERENCES "public"."colecciones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "piezas" ADD CONSTRAINT "piezas_entrada_diario_id_diario_id_fk" FOREIGN KEY ("entrada_diario_id") REFERENCES "public"."diario"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "piezas_rels" ADD CONSTRAINT "piezas_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."piezas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "piezas_rels" ADD CONSTRAINT "piezas_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_piezas_v" ADD CONSTRAINT "_piezas_v_parent_id_piezas_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."piezas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_piezas_v" ADD CONSTRAINT "_piezas_v_version_categoria_id_categorias_id_fk" FOREIGN KEY ("version_categoria_id") REFERENCES "public"."categorias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_piezas_v" ADD CONSTRAINT "_piezas_v_version_coleccion_id_colecciones_id_fk" FOREIGN KEY ("version_coleccion_id") REFERENCES "public"."colecciones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_piezas_v" ADD CONSTRAINT "_piezas_v_version_entrada_diario_id_diario_id_fk" FOREIGN KEY ("version_entrada_diario_id") REFERENCES "public"."diario"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_piezas_v_rels" ADD CONSTRAINT "_piezas_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_piezas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_piezas_v_rels" ADD CONSTRAINT "_piezas_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "colecciones" ADD CONSTRAINT "colecciones_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "diario" ADD CONSTRAINT "diario_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "diario" ADD CONSTRAINT "diario_pieza_relacionada_id_piezas_id_fk" FOREIGN KEY ("pieza_relacionada_id") REFERENCES "public"."piezas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_diario_v" ADD CONSTRAINT "_diario_v_parent_id_diario_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."diario"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_diario_v" ADD CONSTRAINT "_diario_v_version_imagen_id_media_id_fk" FOREIGN KEY ("version_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_diario_v" ADD CONSTRAINT "_diario_v_version_pieza_relacionada_id_piezas_id_fk" FOREIGN KEY ("version_pieza_relacionada_id") REFERENCES "public"."piezas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_pieza_id_piezas_id_fk" FOREIGN KEY ("pieza_id") REFERENCES "public"."piezas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "exports_texts" ADD CONSTRAINT "exports_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."exports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_piezas_fk" FOREIGN KEY ("piezas_id") REFERENCES "public"."piezas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_colecciones_fk" FOREIGN KEY ("colecciones_id") REFERENCES "public"."colecciones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categorias_fk" FOREIGN KEY ("categorias_id") REFERENCES "public"."categorias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_diario_fk" FOREIGN KEY ("diario_id") REFERENCES "public"."diario"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_paginas_fk" FOREIGN KEY ("paginas_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pedidos_fk" FOREIGN KEY ("pedidos_id") REFERENCES "public"."pedidos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_suscriptores_fk" FOREIGN KEY ("suscriptores_id") REFERENCES "public"."suscriptores"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_hero_imagen_id_media_id_fk" FOREIGN KEY ("hero_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_sobre_imagen_id_media_id_fk" FOREIGN KEY ("sobre_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sobre_valores" ADD CONSTRAINT "sobre_valores_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sobre"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sobre" ADD CONSTRAINT "sobre_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sobre" ADD CONSTRAINT "sobre_autora_imagen_id_media_id_fk" FOREIGN KEY ("autora_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ajustes_tienda_pasos" ADD CONSTRAINT "ajustes_tienda_pasos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ajustes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_catalogo_lamina_id_media_id_fk" FOREIGN KEY ("catalogo_lamina_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_seo_imagen_id_media_id_fk" FOREIGN KEY ("seo_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "piezas_categoria_idx" ON "piezas" USING btree ("categoria_id");
  CREATE INDEX "piezas_coleccion_idx" ON "piezas" USING btree ("coleccion_id");
  CREATE INDEX "piezas_entrada_diario_idx" ON "piezas" USING btree ("entrada_diario_id");
  CREATE UNIQUE INDEX "piezas_slug_idx" ON "piezas" USING btree ("slug");
  CREATE INDEX "piezas_updated_at_idx" ON "piezas" USING btree ("updated_at");
  CREATE INDEX "piezas_created_at_idx" ON "piezas" USING btree ("created_at");
  CREATE INDEX "piezas__status_idx" ON "piezas" USING btree ("_status");
  CREATE INDEX "piezas_rels_order_idx" ON "piezas_rels" USING btree ("order");
  CREATE INDEX "piezas_rels_parent_idx" ON "piezas_rels" USING btree ("parent_id");
  CREATE INDEX "piezas_rels_path_idx" ON "piezas_rels" USING btree ("path");
  CREATE INDEX "piezas_rels_media_id_idx" ON "piezas_rels" USING btree ("media_id");
  CREATE INDEX "_piezas_v_parent_idx" ON "_piezas_v" USING btree ("parent_id");
  CREATE INDEX "_piezas_v_version_version_categoria_idx" ON "_piezas_v" USING btree ("version_categoria_id");
  CREATE INDEX "_piezas_v_version_version_coleccion_idx" ON "_piezas_v" USING btree ("version_coleccion_id");
  CREATE INDEX "_piezas_v_version_version_entrada_diario_idx" ON "_piezas_v" USING btree ("version_entrada_diario_id");
  CREATE INDEX "_piezas_v_version_version_slug_idx" ON "_piezas_v" USING btree ("version_slug");
  CREATE INDEX "_piezas_v_version_version_updated_at_idx" ON "_piezas_v" USING btree ("version_updated_at");
  CREATE INDEX "_piezas_v_version_version_created_at_idx" ON "_piezas_v" USING btree ("version_created_at");
  CREATE INDEX "_piezas_v_version_version__status_idx" ON "_piezas_v" USING btree ("version__status");
  CREATE INDEX "_piezas_v_created_at_idx" ON "_piezas_v" USING btree ("created_at");
  CREATE INDEX "_piezas_v_updated_at_idx" ON "_piezas_v" USING btree ("updated_at");
  CREATE INDEX "_piezas_v_latest_idx" ON "_piezas_v" USING btree ("latest");
  CREATE INDEX "_piezas_v_rels_order_idx" ON "_piezas_v_rels" USING btree ("order");
  CREATE INDEX "_piezas_v_rels_parent_idx" ON "_piezas_v_rels" USING btree ("parent_id");
  CREATE INDEX "_piezas_v_rels_path_idx" ON "_piezas_v_rels" USING btree ("path");
  CREATE INDEX "_piezas_v_rels_media_id_idx" ON "_piezas_v_rels" USING btree ("media_id");
  CREATE INDEX "colecciones_imagen_idx" ON "colecciones" USING btree ("imagen_id");
  CREATE UNIQUE INDEX "colecciones_slug_idx" ON "colecciones" USING btree ("slug");
  CREATE INDEX "colecciones_updated_at_idx" ON "colecciones" USING btree ("updated_at");
  CREATE INDEX "colecciones_created_at_idx" ON "colecciones" USING btree ("created_at");
  CREATE UNIQUE INDEX "categorias_slug_idx" ON "categorias" USING btree ("slug");
  CREATE INDEX "categorias_updated_at_idx" ON "categorias" USING btree ("updated_at");
  CREATE INDEX "categorias_created_at_idx" ON "categorias" USING btree ("created_at");
  CREATE INDEX "diario_imagen_idx" ON "diario" USING btree ("imagen_id");
  CREATE INDEX "diario_pieza_relacionada_idx" ON "diario" USING btree ("pieza_relacionada_id");
  CREATE UNIQUE INDEX "diario_slug_idx" ON "diario" USING btree ("slug");
  CREATE INDEX "diario_updated_at_idx" ON "diario" USING btree ("updated_at");
  CREATE INDEX "diario_created_at_idx" ON "diario" USING btree ("created_at");
  CREATE INDEX "diario__status_idx" ON "diario" USING btree ("_status");
  CREATE INDEX "_diario_v_parent_idx" ON "_diario_v" USING btree ("parent_id");
  CREATE INDEX "_diario_v_version_version_imagen_idx" ON "_diario_v" USING btree ("version_imagen_id");
  CREATE INDEX "_diario_v_version_version_pieza_relacionada_idx" ON "_diario_v" USING btree ("version_pieza_relacionada_id");
  CREATE INDEX "_diario_v_version_version_slug_idx" ON "_diario_v" USING btree ("version_slug");
  CREATE INDEX "_diario_v_version_version_updated_at_idx" ON "_diario_v" USING btree ("version_updated_at");
  CREATE INDEX "_diario_v_version_version_created_at_idx" ON "_diario_v" USING btree ("version_created_at");
  CREATE INDEX "_diario_v_version_version__status_idx" ON "_diario_v" USING btree ("version__status");
  CREATE INDEX "_diario_v_created_at_idx" ON "_diario_v" USING btree ("created_at");
  CREATE INDEX "_diario_v_updated_at_idx" ON "_diario_v" USING btree ("updated_at");
  CREATE INDEX "_diario_v_latest_idx" ON "_diario_v" USING btree ("latest");
  CREATE UNIQUE INDEX "paginas_slug_idx" ON "paginas" USING btree ("slug");
  CREATE INDEX "paginas_updated_at_idx" ON "paginas" USING btree ("updated_at");
  CREATE INDEX "paginas_created_at_idx" ON "paginas" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_mini_sizes_mini_filename_idx" ON "media" USING btree ("sizes_mini_filename");
  CREATE INDEX "media_sizes_tarjeta_sizes_tarjeta_filename_idx" ON "media" USING btree ("sizes_tarjeta_filename");
  CREATE INDEX "media_sizes_grande_sizes_grande_filename_idx" ON "media" USING btree ("sizes_grande_filename");
  CREATE INDEX "pedidos_pieza_idx" ON "pedidos" USING btree ("pieza_id");
  CREATE INDEX "pedidos_stripe_session_id_idx" ON "pedidos" USING btree ("stripe_session_id");
  CREATE INDEX "pedidos_updated_at_idx" ON "pedidos" USING btree ("updated_at");
  CREATE INDEX "pedidos_created_at_idx" ON "pedidos" USING btree ("created_at");
  CREATE UNIQUE INDEX "suscriptores_email_idx" ON "suscriptores" USING btree ("email");
  CREATE INDEX "suscriptores_updated_at_idx" ON "suscriptores" USING btree ("updated_at");
  CREATE INDEX "suscriptores_created_at_idx" ON "suscriptores" USING btree ("created_at");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "exports_updated_at_idx" ON "exports" USING btree ("updated_at");
  CREATE INDEX "exports_created_at_idx" ON "exports" USING btree ("created_at");
  CREATE UNIQUE INDEX "exports_filename_idx" ON "exports" USING btree ("filename");
  CREATE INDEX "exports_texts_order_parent" ON "exports_texts" USING btree ("order","parent_id");
  CREATE INDEX "imports_updated_at_idx" ON "imports" USING btree ("updated_at");
  CREATE INDEX "imports_created_at_idx" ON "imports" USING btree ("created_at");
  CREATE UNIQUE INDEX "imports_filename_idx" ON "imports" USING btree ("filename");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_piezas_id_idx" ON "payload_locked_documents_rels" USING btree ("piezas_id");
  CREATE INDEX "payload_locked_documents_rels_colecciones_id_idx" ON "payload_locked_documents_rels" USING btree ("colecciones_id");
  CREATE INDEX "payload_locked_documents_rels_categorias_id_idx" ON "payload_locked_documents_rels" USING btree ("categorias_id");
  CREATE INDEX "payload_locked_documents_rels_diario_id_idx" ON "payload_locked_documents_rels" USING btree ("diario_id");
  CREATE INDEX "payload_locked_documents_rels_paginas_id_idx" ON "payload_locked_documents_rels" USING btree ("paginas_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_pedidos_id_idx" ON "payload_locked_documents_rels" USING btree ("pedidos_id");
  CREATE INDEX "payload_locked_documents_rels_suscriptores_id_idx" ON "payload_locked_documents_rels" USING btree ("suscriptores_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "inicio_hero_hero_imagen_idx" ON "inicio" USING btree ("hero_imagen_id");
  CREATE INDEX "inicio_sobre_sobre_imagen_idx" ON "inicio" USING btree ("sobre_imagen_id");
  CREATE INDEX "sobre_valores_order_idx" ON "sobre_valores" USING btree ("_order");
  CREATE INDEX "sobre_valores_parent_id_idx" ON "sobre_valores" USING btree ("_parent_id");
  CREATE INDEX "sobre_imagen_idx" ON "sobre" USING btree ("imagen_id");
  CREATE INDEX "sobre_autora_autora_imagen_idx" ON "sobre" USING btree ("autora_imagen_id");
  CREATE INDEX "ajustes_tienda_pasos_order_idx" ON "ajustes_tienda_pasos" USING btree ("_order");
  CREATE INDEX "ajustes_tienda_pasos_parent_id_idx" ON "ajustes_tienda_pasos" USING btree ("_parent_id");
  CREATE INDEX "ajustes_catalogo_catalogo_lamina_idx" ON "ajustes" USING btree ("catalogo_lamina_id");
  CREATE INDEX "ajustes_seo_seo_imagen_idx" ON "ajustes" USING btree ("seo_imagen_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "piezas" CASCADE;
  DROP TABLE "piezas_rels" CASCADE;
  DROP TABLE "_piezas_v" CASCADE;
  DROP TABLE "_piezas_v_rels" CASCADE;
  DROP TABLE "colecciones" CASCADE;
  DROP TABLE "categorias" CASCADE;
  DROP TABLE "diario" CASCADE;
  DROP TABLE "_diario_v" CASCADE;
  DROP TABLE "paginas" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "pedidos" CASCADE;
  DROP TABLE "suscriptores" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "exports" CASCADE;
  DROP TABLE "exports_texts" CASCADE;
  DROP TABLE "imports" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "inicio" CASCADE;
  DROP TABLE "sobre_valores" CASCADE;
  DROP TABLE "sobre" CASCADE;
  DROP TABLE "ajustes_tienda_pasos" CASCADE;
  DROP TABLE "ajustes" CASCADE;
  DROP TYPE "public"."enum_piezas_estado";
  DROP TYPE "public"."enum_piezas_status";
  DROP TYPE "public"."enum__piezas_v_version_estado";
  DROP TYPE "public"."enum__piezas_v_version_status";
  DROP TYPE "public"."enum_colecciones_estado";
  DROP TYPE "public"."enum_diario_formato";
  DROP TYPE "public"."enum_diario_categoria";
  DROP TYPE "public"."enum_diario_status";
  DROP TYPE "public"."enum__diario_v_version_formato";
  DROP TYPE "public"."enum__diario_v_version_categoria";
  DROP TYPE "public"."enum__diario_v_version_status";
  DROP TYPE "public"."enum_pedidos_estado";
  DROP TYPE "public"."enum_pedidos_envio";
  DROP TYPE "public"."enum_exports_format";
  DROP TYPE "public"."enum_exports_sort_order";
  DROP TYPE "public"."enum_exports_drafts";
  DROP TYPE "public"."enum_imports_import_mode";
  DROP TYPE "public"."enum_imports_status";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";`)
}
