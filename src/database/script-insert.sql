USE zymos;

-- ============================================================
-- 1. TABELAS DE DOMINIO
-- ============================================================

INSERT INTO plano (id, nome, tanques_min, tanques_max, valor_setup_tanque, valor_mensal_tanque) VALUES
(1, 'Basico', 1, 9, 1200.00, 290.00),
(2, 'Padrao', 10, 49, 900.00, 240.00),
(3, 'Industrial', 50, NULL, 600.00, 190.00);

INSERT INTO cargo (id, nome, permissionamento) VALUES
(1, 'Administrador', 1),
(2, 'Mestre Cervejeiro', 2),
(3, 'Operador', 3),
(4, 'Qualidade', 4);

INSERT INTO tipo_cerveja (id, tipo) VALUES
(1, 'Ale'),
(2, 'Lager');

INSERT INTO levedura (id, nome) VALUES
(1, 'Saccharomyces cerevisiae'),
(2, 'Saccharomyces pastorianus'),
(3, 'Saccharomyces carlsbergensis');

INSERT INTO status_tanque (id, nome) VALUES
(1, 'Disponivel'),
(2, 'Em uso'),
(3, 'Em limpeza'),
(4, 'Manutencao'),
(5, 'Indisponivel');

INSERT INTO status_lote (id, nome) VALUES
(1, 'Em andamento'),
(2, 'Finalizado'),
(3, 'Cancelado');

INSERT INTO status_unidade (id, nome) VALUES
(1, 'Solicitada / Em Analise'),
(2, 'Aguardando Setup Hardware'),
(3, 'Ativa'),
(4, 'Inativa');

INSERT INTO status_sensor (id, nome) VALUES
(1, 'Ativo'),
(2, 'Inativo'),
(3, 'Manutencao');

INSERT INTO status_contato (id, nome) VALUES
(1, 'Recebido'),
(2, 'Em atendimento'),
(3, 'Concluido');

INSERT INTO tipo_alerta (id, nome) VALUES
(1, 'Temperatura abaixo do limite'),
(2, 'Temperatura acima do limite');

INSERT INTO status_chamado (id, nome) VALUES
(1, 'Aberto'),
(2, 'Em atendimento'),
(3, 'Resolvido'),
(4, 'Fechado');

-- ============================================================
-- 2. EMPRESA, CODIGO, USUARIO, CONTATO E UNIDADES
-- ============================================================

INSERT INTO empresa (id, fk_plano, statuss, nome, cnpj, dt_inicio_contrato) VALUES
(1, 2, 1, 'Cervejaria Horizonte', '12345678000190', '2026-01-10');

INSERT INTO codigo_ativacao (id, fk_empresa, statuss, codigo, dt_geracao, dt_expiracao) VALUES
(1, 1, 1, 'ZYMOS-HORIZ-2026', '2026-01-10 10:00:00', '2026-12-31 23:59:59');

INSERT INTO usuario (id, fk_empresa, fk_cargo, statuss, nome, email, senha) VALUES
(1, 1, 1, 1, 'Carlos Silva', 'carlos.silva@cervejariahorizonte.com', 'SUBSTITUIR_POR_HASH_SEGURO');

INSERT INTO contato (id, fk_status_contato, qtdtanques, nome, email, mensagem, dt_contato) VALUES
(1, 1, 10, 'Joao Mendes', 'joao@email.com', 'Tenho interesse na plataforma Zymos.', '2026-11-28 14:20:00');

INSERT INTO unidade (id, fk_empresa, fk_usuario_criador, fk_status_unidade, quantidade_tanques, cnpj, nome, logradouro, numero, complemento, bairro, cidade, uf, cep) VALUES
(1, 1, 1, 3, 4, '12345678000270', 'Matriz Ribeirao Preto', 'Avenida das Cervejarias', '1000', NULL, 'Centro', 'Ribeirao Preto', 'SP', '14000000'),
(2, 1, 1, 3, 5, '12345678000350', 'Unidade Campinas', 'Avenida Industrial', '500', NULL, 'Distrito Industrial', 'Campinas', 'SP', '13000000'),
(3, 1, 1, 3, 3, '12345678000431', 'Unidade Sorocaba', 'Rodovia Raposo Tavares', '2500', 'Galpao B', 'Zona Industrial', 'Sorocaba', 'SP', '18000000');

INSERT INTO cerveja (id, fk_tipo_cerveja, fk_levedura, fk_usuario_criador, nome, temperatura_min, temperatura_max, tempo_fermentacao_dias) VALUES
(1, 1, 1, 1, 'IPA', 15.0, 24.0, 14),
(2, 1, 1, 1, 'Red Ale', 15.0, 24.0, 14),
(3, 2, 2, 1, 'Pilsen', 8.0, 14.0, 21);

-- ============================================================
-- 3. TANQUES E SENSORES
-- ============================================================

INSERT INTO tanque (id, fk_unidade, fk_usuario_criador, fk_status_tanque, nome, capacidade) VALUES
(1, 1, 1, 2, 'TQ-01', 10000),
(2, 1, 1, 2, 'TQ-02', 10000),
(3, 1, 1, 3, 'TQ-03', 10000),
(4, 1, 1, 2, 'TQ-04', 10000),
(5, 2, 1, 2, 'TQ-05', 10000),
(6, 2, 1, 2, 'TQ-06', 10000),
(7, 2, 1, 3, 'TQ-07', 10000),
(8, 2, 1, 1, 'TQ-08', 10000),
(9, 2, 1, 1, 'TQ-09', 10000),
(10, 3, 1, 2, 'TQ-10', 10000),
(11, 3, 1, 3, 'TQ-11', 10000),
(12, 3, 1, 2, 'TQ-12', 10000);

INSERT INTO sensor (id, fk_unidade, fk_status_sensor, modelo) VALUES
(1, 1, 1, 'LM35'),
(2, 1, 1, 'LM35'),
(3, 1, 1, 'LM35'),
(4, 1, 1, 'LM35'),
(5, 2, 1, 'LM35'),
(6, 2, 1, 'LM35'),
(7, 2, 1, 'LM35'),
(8, 2, 1, 'LM35'),
(9, 2, 1, 'LM35'),
(10, 3, 1, 'LM35'),
(11, 3, 1, 'LM35'),
(12, 3, 1, 'LM35');

-- ============================================================
-- 4. LOTES E PRODUCAO (A PARTIR DE SEGUNDA 2026-11-30)
-- Lote 100 ('101-A') em andamento, apenas em lote + producao
-- (sem leitura_sensor e sem alerta).
-- Demais lotes cobrem Em andamento (1), Finalizado (2) e
-- Cancelado (3) nas 3 unidades.
-- ============================================================

INSERT INTO lote (id, codigo, volume_litros, fk_cerveja, fk_unidade, fk_usuario_criador, fk_status_lote, dt_inicio, dt_fim) VALUES
-- Unidade 1: 100 ('101-A') em andamento sem leituras, 101 em andamento com leituras, 102 finalizado, 103 cancelado
(100, '101-A', 8000, 1, 1, 1, 1, '2026-11-30 08:00:00', NULL),
(101, '102-A', 7500, 2, 1, 1, 1, '2026-11-30 08:30:00', NULL),
(102, '098-F', 7000, 3, 1, 1, 2, '2026-11-30 08:00:00', '2026-12-02 18:00:00'),
(103, '099-C', 6000, 1, 1, 1, 3, '2026-11-30 09:00:00', '2026-12-01 11:00:00'),
-- Unidade 2: 104 em andamento, 105 em andamento, 106 finalizado, 107 cancelado
(104, '104-A', 9000, 3, 2, 1, 1, '2026-11-30 08:00:00', NULL),
(105, '105-A', 8500, 1, 2, 1, 1, '2026-11-30 10:00:00', NULL),
(106, '095-F', 7500, 2, 2, 1, 2, '2026-11-30 08:00:00', '2026-12-02 17:30:00'),
(107, '096-C', 6500, 3, 2, 1, 3, '2026-11-30 10:30:00', '2026-12-01 15:00:00'),
-- Unidade 3: 108 em andamento, 109 finalizado, 110 cancelado
(108, '108-A', 7200, 2, 3, 1, 1, '2026-11-30 08:30:00', NULL),
(109, '092-F', 6800, 1, 3, 1, 2, '2026-11-30 08:00:00', '2026-12-02 16:00:00'),
(110, '093-C', 5000, 3, 3, 1, 3, '2026-11-30 11:00:00', '2026-12-01 12:00:00');

INSERT INTO producao (fk_lote, fk_tanque, fk_sensor, dt_entrada, dt_saida) VALUES
-- Unidade 1
(100, 1, 1, '2026-11-30 08:00:00', NULL),
(101, 2, 2, '2026-11-30 08:30:00', NULL),
(102, 3, 3, '2026-11-30 08:00:00', '2026-12-02 18:00:00'),
(103, 4, 4, '2026-11-30 09:00:00', '2026-12-01 11:00:00'),
-- Unidade 2
(104, 5, 5, '2026-11-30 08:00:00', NULL),
(105, 6, 6, '2026-11-30 10:00:00', NULL),
(106, 7, 7, '2026-11-30 08:00:00', '2026-12-02 17:30:00'),
(107, 8, 8, '2026-11-30 10:30:00', '2026-12-01 15:00:00'),
-- Unidade 3
(108, 10, 10, '2026-11-30 08:30:00', NULL),
(109, 11, 11, '2026-11-30 08:00:00', '2026-12-02 16:00:00'),
(110, 12, 12, '2026-11-30 11:00:00', '2026-12-01 12:00:00');

-- ============================================================
-- 5. LEITURAS DE SENSOR (SEM ID EXPLICITO / AUTO_INCREMENT)
-- Lote 100 ('101-A') EXCLUIDO propositalmente.
-- Historico longo de 2026-11-30 a 2026-12-03 cobrindo:
-- - Em andamento estavel, em andamento com alerta aberto e resolvido
-- - Finalizado com historico completo e alertas resolvidos
-- - Cancelado com historico parcial e desvio
-- ============================================================

INSERT INTO leitura_sensor (fk_lote, fk_tanque, temperatura, dt_medicao) VALUES
-- Lote 101 ('102-A', Red Ale, 15.0-24.0, Tanque 2) - Em andamento: pico resolvido + alerta aberto hoje
(101, 2, 18.4, '2026-11-30 09:00:00'),
(101, 2, 18.9, '2026-11-30 11:00:00'),
(101, 2, 19.3, '2026-11-30 13:00:00'),
(101, 2, 19.7, '2026-11-30 15:00:00'),
(101, 2, 20.1, '2026-11-30 17:00:00'),
(101, 2, 19.8, '2026-11-30 19:00:00'),
(101, 2, 19.2, '2026-11-30 21:00:00'),
(101, 2, 18.8, '2026-11-30 23:00:00'),
(101, 2, 19.1, '2026-12-01 01:00:00'),
(101, 2, 19.5, '2026-12-01 03:00:00'),
(101, 2, 20.0, '2026-12-01 05:00:00'),
(101, 2, 20.6, '2026-12-01 07:00:00'),
(101, 2, 21.2, '2026-12-01 09:00:00'),
(101, 2, 22.0, '2026-12-01 11:00:00'),
(101, 2, 24.4, '2026-12-01 13:00:00'), -- pico > 24.0 (resolvido as 15:00)
(101, 2, 21.8, '2026-12-01 15:00:00'),
(101, 2, 20.5, '2026-12-01 17:00:00'),
(101, 2, 19.9, '2026-12-01 19:00:00'),
(101, 2, 19.4, '2026-12-01 21:00:00'),
(101, 2, 19.1, '2026-12-01 23:00:00'),
(101, 2, 19.5, '2026-12-02 02:00:00'),
(101, 2, 20.2, '2026-12-02 06:00:00'),
(101, 2, 20.9, '2026-12-02 10:00:00'),
(101, 2, 21.4, '2026-12-02 14:00:00'),
(101, 2, 20.7, '2026-12-02 18:00:00'),
(101, 2, 20.1, '2026-12-02 22:00:00'),
(101, 2, 20.4, '2026-12-03 02:00:00'),
(101, 2, 21.1, '2026-12-03 06:00:00'),
(101, 2, 22.3, '2026-12-03 10:00:00'),
(101, 2, 24.8, '2026-12-03 12:10:00'), -- alerta aberto hoje (> 24.0)

-- Lote 102 ('098-F', Pilsen, 8.0-14.0, Tanque 3) - Finalizado: historico completo com 1 alerta resolvido
(102, 3, 10.2, '2026-11-30 08:00:00'),
(102, 3, 10.6, '2026-11-30 12:00:00'),
(102, 3, 11.1, '2026-11-30 16:00:00'),
(102, 3, 10.8, '2026-11-30 20:00:00'),
(102, 3, 10.4, '2026-12-01 00:00:00'),
(102, 3, 10.0, '2026-12-01 04:00:00'),
(102, 3, 7.3,  '2026-12-01 08:00:00'), -- abaixo de 8.0 (resolvido as 12:00)
(102, 3, 9.8,  '2026-12-01 12:00:00'),
(102, 3, 11.4, '2026-12-01 16:00:00'),
(102, 3, 11.9, '2026-12-01 20:00:00'),
(102, 3, 11.5, '2026-12-02 00:00:00'),
(102, 3, 11.0, '2026-12-02 04:00:00'),
(102, 3, 10.7, '2026-12-02 08:00:00'),
(102, 3, 11.2, '2026-12-02 12:00:00'),
(102, 3, 11.6, '2026-12-02 16:00:00'),
(102, 3, 11.3, '2026-12-02 18:00:00'),

-- Lote 103 ('099-C', IPA, 15.0-24.0, Tanque 4) - Cancelado: historico curto com desvio
(103, 4, 18.0, '2026-11-30 09:00:00'),
(103, 4, 19.2, '2026-11-30 15:00:00'),
(103, 4, 25.4, '2026-11-30 21:00:00'), -- acima de 24.0 (resolvido antes do cancelamento)
(103, 4, 21.0, '2026-12-01 03:00:00'),
(103, 4, 20.2, '2026-12-01 11:00:00'),

-- Lote 104 ('104-A', Pilsen, 8.0-14.0, Tanque 5) - Em andamento: historico longo com alerta aberto hoje
(104, 5, 10.5, '2026-11-30 08:00:00'),
(104, 5, 10.9, '2026-11-30 11:00:00'),
(104, 5, 11.3, '2026-11-30 14:00:00'),
(104, 5, 11.8, '2026-11-30 17:00:00'),
(104, 5, 11.4, '2026-11-30 20:00:00'),
(104, 5, 10.8, '2026-11-30 23:00:00'),
(104, 5, 10.2, '2026-12-01 02:00:00'),
(104, 5, 9.9,  '2026-12-01 05:00:00'),
(104, 5, 10.4, '2026-12-01 08:00:00'),
(104, 5, 11.2, '2026-12-01 11:00:00'),
(104, 5, 12.1, '2026-12-01 14:00:00'),
(104, 5, 12.6, '2026-12-01 17:00:00'),
(104, 5, 12.0, '2026-12-01 20:00:00'),
(104, 5, 11.5, '2026-12-01 23:00:00'),
(104, 5, 11.0, '2026-12-02 03:00:00'),
(104, 5, 10.7, '2026-12-02 07:00:00'),
(104, 5, 11.6, '2026-12-02 11:00:00'),
(104, 5, 12.4, '2026-12-02 15:00:00'),
(104, 5, 11.9, '2026-12-02 19:00:00'),
(104, 5, 11.2, '2026-12-02 23:00:00'),
(104, 5, 10.1, '2026-12-03 03:00:00'),
(104, 5, 9.5,  '2026-12-03 07:00:00'),
(104, 5, 8.6,  '2026-12-03 10:00:00'),
(104, 5, 7.2,  '2026-12-03 12:15:00'), -- alerta aberto hoje (< 8.0)

-- Lote 105 ('105-A', IPA, 15.0-24.0, Tanque 6) - Em andamento: historico longo estavel dentro da faixa
(105, 6, 18.5, '2026-11-30 10:00:00'),
(105, 6, 19.0, '2026-11-30 14:00:00'),
(105, 6, 19.6, '2026-11-30 18:00:00'),
(105, 6, 19.2, '2026-11-30 22:00:00'),
(105, 6, 18.8, '2026-12-01 02:00:00'),
(105, 6, 19.1, '2026-12-01 06:00:00'),
(105, 6, 19.8, '2026-12-01 10:00:00'),
(105, 6, 20.4, '2026-12-01 14:00:00'),
(105, 6, 20.9, '2026-12-01 18:00:00'),
(105, 6, 20.1, '2026-12-01 22:00:00'),
(105, 6, 19.5, '2026-12-02 02:00:00'),
(105, 6, 19.7, '2026-12-02 06:00:00'),
(105, 6, 20.3, '2026-12-02 10:00:00'),
(105, 6, 21.0, '2026-12-02 14:00:00'),
(105, 6, 20.6, '2026-12-02 18:00:00'),
(105, 6, 20.0, '2026-12-02 22:00:00'),
(105, 6, 19.6, '2026-12-03 02:00:00'),
(105, 6, 20.1, '2026-12-03 06:00:00'),
(105, 6, 20.7, '2026-12-03 10:00:00'),
(105, 6, 21.2, '2026-12-03 12:12:00'),

-- Lote 106 ('095-F', Red Ale, 15.0-24.0, Tanque 7) - Finalizado: historico com 1 alerta resolvido
(106, 7, 18.2, '2026-11-30 08:00:00'),
(106, 7, 19.1, '2026-11-30 14:00:00'),
(106, 7, 19.8, '2026-11-30 20:00:00'),
(106, 7, 19.4, '2026-12-01 02:00:00'),
(106, 7, 14.1, '2026-12-01 08:00:00'), -- abaixo de 15.0 (resolvido as 14:00)
(106, 7, 18.7, '2026-12-01 14:00:00'),
(106, 7, 20.2, '2026-12-01 20:00:00'),
(106, 7, 20.8, '2026-12-02 02:00:00'),
(106, 7, 21.3, '2026-12-02 08:00:00'),
(106, 7, 20.5, '2026-12-02 14:00:00'),
(106, 7, 19.9, '2026-12-02 17:30:00'),

-- Lote 107 ('096-C', Pilsen, 8.0-14.0, Tanque 8) - Cancelado: historico curto
(107, 8, 11.0, '2026-11-30 10:30:00'),
(107, 8, 11.8, '2026-11-30 18:30:00'),
(107, 8, 12.2, '2026-12-01 06:30:00'),
(107, 8, 11.5, '2026-12-01 15:00:00'),

-- Lote 108 ('108-A', Red Ale, 15.0-24.0, Tanque 10) - Em andamento: historico longo com alerta aberto hoje
(108, 10, 18.0, '2026-11-30 08:30:00'),
(108, 10, 18.6, '2026-11-30 12:30:00'),
(108, 10, 19.2, '2026-11-30 16:30:00'),
(108, 10, 18.9, '2026-11-30 20:30:00'),
(108, 10, 18.4, '2026-12-01 00:30:00'),
(108, 10, 18.7, '2026-12-01 04:30:00'),
(108, 10, 19.5, '2026-12-01 08:30:00'),
(108, 10, 20.3, '2026-12-01 12:30:00'),
(108, 10, 21.0, '2026-12-01 16:30:00'),
(108, 10, 20.4, '2026-12-01 20:30:00'),
(108, 10, 19.6, '2026-12-02 00:30:00'),
(108, 10, 19.1, '2026-12-02 04:30:00'),
(108, 10, 19.8, '2026-12-02 08:30:00'),
(108, 10, 20.6, '2026-12-02 12:30:00'),
(108, 10, 21.2, '2026-12-02 16:30:00'),
(108, 10, 20.1, '2026-12-02 20:30:00'),
(108, 10, 18.5, '2026-12-03 00:30:00'),
(108, 10, 16.8, '2026-12-03 04:30:00'),
(108, 10, 15.6, '2026-12-03 08:30:00'),
(108, 10, 14.3, '2026-12-03 12:14:00'), -- alerta aberto hoje (< 15.0)

-- Lote 109 ('092-F', IPA, 15.0-24.0, Tanque 11) - Finalizado: historico completo sem alertas
(109, 11, 19.0, '2026-11-30 08:00:00'),
(109, 11, 19.5, '2026-11-30 14:00:00'),
(109, 11, 20.1, '2026-11-30 20:00:00'),
(109, 11, 19.7, '2026-12-01 02:00:00'),
(109, 11, 19.3, '2026-12-01 08:00:00'),
(109, 11, 20.4, '2026-12-01 14:00:00'),
(109, 11, 21.0, '2026-12-01 20:00:00'),
(109, 11, 20.5, '2026-12-02 02:00:00'),
(109, 11, 19.9, '2026-12-02 08:00:00'),
(109, 11, 20.2, '2026-12-02 14:00:00'),
(109, 11, 19.8, '2026-12-02 16:00:00'),

-- Lote 110 ('093-C', Pilsen, 8.0-14.0, Tanque 12) - Cancelado: historico curto
(110, 12, 10.8, '2026-11-30 11:00:00'),
(110, 12, 11.2, '2026-11-30 19:00:00'),
(110, 12, 11.6, '2026-12-01 05:00:00'),
(110, 12, 11.1, '2026-12-01 12:00:00');

-- ============================================================
-- 6. ALERTAS (SEM ALERTA DO LOTE 101-A / id = 100)
-- ============================================================

-- Lote 101 ('102-A', Red Ale > 24.0): alerta resolvido em 01/12
INSERT INTO alerta (fk_leitura, fk_tipo_alerta, descricao, dt_alerta, dt_resolucao)
SELECT id, 2, 'Temperatura acima do limite maximo (24.0 graus C)', dt_medicao, '2026-12-01 15:00:00'
FROM leitura_sensor
WHERE fk_lote = 101 AND fk_tanque = 2 AND dt_medicao = '2026-12-01 13:00:00';

-- Lote 101 ('102-A', Red Ale > 24.0): alerta aberto hoje
INSERT INTO alerta (fk_leitura, fk_tipo_alerta, descricao, dt_alerta, dt_resolucao)
SELECT id, 2, 'Temperatura acima do limite maximo (24.0 graus C)', dt_medicao, NULL
FROM leitura_sensor
WHERE fk_lote = 101 AND fk_tanque = 2 AND dt_medicao = '2026-12-03 12:10:00';

-- Lote 102 ('098-F', Pilsen < 8.0, finalizado): alerta resolvido em 01/12
INSERT INTO alerta (fk_leitura, fk_tipo_alerta, descricao, dt_alerta, dt_resolucao)
SELECT id, 1, 'Temperatura abaixo do limite minimo (8.0 graus C)', dt_medicao, '2026-12-01 12:00:00'
FROM leitura_sensor
WHERE fk_lote = 102 AND fk_tanque = 3 AND dt_medicao = '2026-12-01 08:00:00';

-- Lote 103 ('099-C', IPA > 24.0, cancelado): alerta resolvido antes do cancelamento
INSERT INTO alerta (fk_leitura, fk_tipo_alerta, descricao, dt_alerta, dt_resolucao)
SELECT id, 2, 'Temperatura acima do limite maximo (24.0 graus C)', dt_medicao, '2026-12-01 03:00:00'
FROM leitura_sensor
WHERE fk_lote = 103 AND fk_tanque = 4 AND dt_medicao = '2026-11-30 21:00:00';

-- Lote 104 ('104-A', Pilsen < 8.0): alerta aberto hoje
INSERT INTO alerta (fk_leitura, fk_tipo_alerta, descricao, dt_alerta, dt_resolucao)
SELECT id, 1, 'Temperatura abaixo do limite minimo (8.0 graus C)', dt_medicao, NULL
FROM leitura_sensor
WHERE fk_lote = 104 AND fk_tanque = 5 AND dt_medicao = '2026-12-03 12:15:00';

-- Lote 106 ('095-F', Red Ale < 15.0, finalizado): alerta resolvido em 01/12
INSERT INTO alerta (fk_leitura, fk_tipo_alerta, descricao, dt_alerta, dt_resolucao)
SELECT id, 1, 'Temperatura abaixo do limite minimo (15.0 graus C)', dt_medicao, '2026-12-01 14:00:00'
FROM leitura_sensor
WHERE fk_lote = 106 AND fk_tanque = 7 AND dt_medicao = '2026-12-01 08:00:00';

-- Lote 108 ('108-A', Red Ale < 15.0): alerta aberto hoje
INSERT INTO alerta (fk_leitura, fk_tipo_alerta, descricao, dt_alerta, dt_resolucao)
SELECT id, 1, 'Temperatura abaixo do limite minimo (15.0 graus C)', dt_medicao, NULL
FROM leitura_sensor
WHERE fk_lote = 108 AND fk_tanque = 10 AND dt_medicao = '2026-12-03 12:14:00';

-- ============================================================
-- 7. CHAMADO
-- ============================================================

INSERT INTO chamado (id, fk_usuario, fk_status_chamado, assunto, descricao, dt_abertura, dt_atualizacao) VALUES
(1, 1, 1, 'Duvida sobre monitoramento', 'Gostaria de entender melhor o funcionamento dos alertas.', '2026-12-01 09:15:00', '2026-12-01 09:15:00');