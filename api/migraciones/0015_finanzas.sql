CREATE TABLE `fin_compras` (
	`id` text PRIMARY KEY NOT NULL,
	`numero` text,
	`fecha` text,
	`vence` text,
	`estado` text NOT NULL,
	`proveedor_id` text,
	`proveedor_nombre` text,
	`proveedor_nit` text,
	`subtotal` real NOT NULL,
	`total` real NOT NULL,
	`pagado` real NOT NULL,
	`saldo` real NOT NULL,
	`moneda` text,
	`centro_costo` text,
	`pasada` integer NOT NULL,
	`actualizado` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `fin_compras_fecha` ON `fin_compras` (`fecha`);--> statement-breakpoint
CREATE INDEX `fin_compras_estado` ON `fin_compras` (`estado`,`vence`);--> statement-breakpoint
CREATE TABLE `fin_cuentas` (
	`id` text PRIMARY KEY NOT NULL,
	`nombre` text NOT NULL,
	`numero` text,
	`tipo` text NOT NULL,
	`estado` text NOT NULL,
	`saldo` real,
	`actualizado` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `fin_eventos` (
	`id` text PRIMARY KEY NOT NULL,
	`recurso` text NOT NULL,
	`recurso_id` text NOT NULL,
	`borrado` integer DEFAULT false NOT NULL,
	`recibido` integer NOT NULL,
	`procesado` integer
);
--> statement-breakpoint
CREATE INDEX `fin_eventos_pendientes` ON `fin_eventos` (`procesado`,`recibido`);--> statement-breakpoint
CREATE TABLE `fin_factura_proyecto` (
	`factura_id` text PRIMARY KEY NOT NULL,
	`proyecto_id` text NOT NULL,
	`creado` integer NOT NULL,
	`autor` text NOT NULL,
	FOREIGN KEY (`proyecto_id`) REFERENCES `proyectos`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `fin_fp_proyecto` ON `fin_factura_proyecto` (`proyecto_id`);--> statement-breakpoint
CREATE TABLE `fin_facturas` (
	`id` text PRIMARY KEY NOT NULL,
	`numero` text,
	`fecha` text,
	`vence` text,
	`estado` text NOT NULL,
	`cliente_id` text,
	`cliente_nombre` text,
	`cliente_nit` text,
	`subtotal` real NOT NULL,
	`total` real NOT NULL,
	`pagado` real NOT NULL,
	`saldo` real NOT NULL,
	`moneda` text,
	`vendedor` text,
	`centro_costo` text,
	`estado_dian` text,
	`pasada` integer NOT NULL,
	`actualizado` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `fin_facturas_fecha` ON `fin_facturas` (`fecha`);--> statement-breakpoint
CREATE INDEX `fin_facturas_estado` ON `fin_facturas` (`estado`,`vence`);--> statement-breakpoint
CREATE INDEX `fin_facturas_nit` ON `fin_facturas` (`cliente_nit`);--> statement-breakpoint
CREATE TABLE `fin_gastos` (
	`origen` text NOT NULL,
	`origen_id` text NOT NULL,
	`orden` integer NOT NULL,
	`fecha` text,
	`cuenta_id` text,
	`cuenta` text,
	`subtotal` real NOT NULL,
	PRIMARY KEY(`origen`, `origen_id`, `orden`)
);
--> statement-breakpoint
CREATE INDEX `fin_gastos_fecha` ON `fin_gastos` (`fecha`);--> statement-breakpoint
CREATE TABLE `fin_items_servicio` (
	`item_id` text PRIMARY KEY NOT NULL,
	`servicio` text NOT NULL,
	`actualizado` integer NOT NULL,
	`autor` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `fin_kv` (
	`clave` text PRIMARY KEY NOT NULL,
	`valor` text NOT NULL,
	`expira` integer,
	`actualizado` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `fin_lineas` (
	`factura_id` text NOT NULL,
	`orden` integer NOT NULL,
	`item_id` text,
	`nombre` text,
	`subtotal` real NOT NULL,
	PRIMARY KEY(`factura_id`, `orden`),
	FOREIGN KEY (`factura_id`) REFERENCES `fin_facturas`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `fin_lineas_item` ON `fin_lineas` (`item_id`);--> statement-breakpoint
CREATE TABLE `fin_notas` (
	`id` text PRIMARY KEY NOT NULL,
	`numero` text,
	`fecha` text,
	`estado` text NOT NULL,
	`cliente_id` text,
	`cliente_nombre` text,
	`cliente_nit` text,
	`subtotal` real NOT NULL,
	`total` real NOT NULL,
	`pasada` integer NOT NULL,
	`actualizado` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `fin_notas_fecha` ON `fin_notas` (`fecha`);--> statement-breakpoint
CREATE TABLE `fin_pagos` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo` text NOT NULL,
	`numero` text,
	`fecha` text,
	`estado` text NOT NULL,
	`metodo` text,
	`contacto_id` text,
	`contacto_nombre` text,
	`cuenta_id` text,
	`cuenta_nombre` text,
	`monto` real NOT NULL,
	`documentos` text,
	`pasada` integer NOT NULL,
	`actualizado` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `fin_pagos_fecha` ON `fin_pagos` (`tipo`,`fecha`);--> statement-breakpoint
CREATE TABLE `fin_reportes` (
	`clave` text PRIMARY KEY NOT NULL,
	`datos` text NOT NULL,
	`creado` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `fin_sincronizacion` (
	`recurso` text PRIMARY KEY NOT NULL,
	`cursor` integer DEFAULT 0 NOT NULL,
	`pasada` integer DEFAULT 1 NOT NULL,
	`total` integer,
	`pasada_completa` integer,
	`error` text,
	`actualizado` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `fin_suscripciones` (
	`id` text PRIMARY KEY NOT NULL,
	`evento` text NOT NULL,
	`secreto` text NOT NULL,
	`creado` integer NOT NULL,
	`autor` text NOT NULL
);
