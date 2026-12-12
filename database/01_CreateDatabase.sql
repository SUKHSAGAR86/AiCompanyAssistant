-- ============================================================================
-- Script 01: Create Database
-- Project: AI Company Assistant
-- Description: Creates the AICompanyDB database if it does not already exist.
-- ============================================================================

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'AICompanyDB')
BEGIN
    CREATE DATABASE [AICompanyDB]
    COLLATE Latin1_General_CI_AS;
    PRINT 'Database [AICompanyDB] created successfully.';
END
ELSE
BEGIN
    PRINT 'Database [AICompanyDB] already exists. Skipping creation.';
END
GO

USE [AICompanyDB];
GO
