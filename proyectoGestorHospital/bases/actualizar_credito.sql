-- ==========================================================================
-- Actualización para bases que YA existen (por ejemplo la de Railway): agrega el crédito
-- del paciente sin borrar nada. Ejecútala UNA sola vez. Las bases nuevas ya lo traen
-- en baseTablas.sql, así que ahí no hace falta.
-- ==========================================================================
USE gestor_citas;

ALTER TABLE Paciente
    ADD COLUMN Saldo DECIMAL(10,2) NOT NULL DEFAULT 0 AFTER Estatus_Activo,
    ADD CONSTRAINT chk_paciente_saldo CHECK (Saldo >= 0);

CREATE TABLE Movimiento_Credito (
    id_Movimiento INT AUTO_INCREMENT PRIMARY KEY,
    Paciente_id_Paciente INT NOT NULL,
    Tipo ENUM('Recarga','Retiro','Cobro','Reembolso') NOT NULL,
    Monto DECIMAL(10,2) NOT NULL CHECK (Monto > 0),
    Saldo_Resultante DECIMAL(10,2) NOT NULL CHECK (Saldo_Resultante >= 0),
    Cita_Folio_Cita INT NULL,
    Fecha DATETIME NOT NULL,
    FOREIGN KEY (Paciente_id_Paciente) REFERENCES Paciente(id_Paciente),
    FOREIGN KEY (Cita_Folio_Cita) REFERENCES Cita(Folio_Cita)
);
