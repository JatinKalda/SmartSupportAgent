package com.jatin.smartsupport.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jatin.smartsupport.entity.Ticket;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

}