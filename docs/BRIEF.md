# Proyecto Recetario Digital

Proyecto que busca guardar recetas de cocina en la nube. Cada usuario puede publicar recetas de cocina que otros usuarios pueden ver.

## Modelos de dominio

User
id
firstName
lastName
email
password

Recipe
name
description
content
created_by Rel<User>

## Requerimientos técnicos

Crear una API con NodeJS y Typescript usando el framework Express, patrón MVC y vistas en handlebars con bootstrap.

