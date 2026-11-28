-- O índice do hub fica antes das categorias, sem partir o grupo de dispositivos.
update nav_item set position = position + 1
where parent_id = 'biblioteca' and id <> 'acervo';
