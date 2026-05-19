package com.jatin.smartsupport.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jatin.smartsupport.entity.Ticket;
import com.jatin.smartsupport.repository.TicketRepository;
import com.jatin.smartsupport.service.GeminiService;

@RestController
@RequestMapping("/api")
public class HelloController {

    @Autowired
    private GeminiService geminiService;

    @Autowired
    private TicketRepository ticketRepository;

    @GetMapping("/ticket/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }

    // CREATE TICKET
    @PostMapping("/ticket")
    public Ticket createTicket(@RequestBody Ticket ticket) {

        String aiResponse = geminiService.getAIResponse(ticket.getIssue());

        ticket.setCategory("AI Generated");
        ticket.setPriority("High");
        ticket.setStatus("OPEN");
        ticket.setResponse(aiResponse);

        return ticketRepository.save(ticket);
    }

    // GET ALL TICKETS
    @GetMapping("/tickets")
    public List<Ticket> getAllTickets(@RequestParam(required = false) String search) {
        List<Ticket> tickets = ticketRepository.findAll();

        if (search == null || search.isBlank()) {
            return tickets;
        }

        String query = search.toLowerCase();
        return tickets.stream()
                .filter(ticket ->
                        contains(ticket.getCustomerName(), query)
                                || contains(ticket.getIssue(), query)
                                || contains(ticket.getCategory(), query)
                                || contains(ticket.getPriority(), query)
                                || contains(ticket.getStatus(), query))
                .toList();
    }

    private boolean contains(String value, String query) {
        return value != null && value.toLowerCase().contains(query);
    }

    // GET TICKET BY ID
    @GetMapping("/ticket/{id}")
    public ResponseEntity<Ticket> getTicketById(@PathVariable Long id) {
        Optional<Ticket> ticket = ticketRepository.findById(id);
        return ticket.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // UPDATE TICKET
    @PutMapping("/ticket/{id}")
    public ResponseEntity<Ticket> updateTicket(
            @PathVariable Long id,
            @RequestBody Ticket updatedTicket) {

        Ticket existingTicket =
                ticketRepository.findById(id).orElse(null);

        if (existingTicket == null) {
            return ResponseEntity.notFound().build();
        }

        if (updatedTicket.getCustomerName() != null) {
            existingTicket.setCustomerName(updatedTicket.getCustomerName());
        }
        if (updatedTicket.getIssue() != null) {
            existingTicket.setIssue(updatedTicket.getIssue());
        }
        if (updatedTicket.getCategory() != null) {
            existingTicket.setCategory(updatedTicket.getCategory());
        }
        if (updatedTicket.getPriority() != null) {
            existingTicket.setPriority(updatedTicket.getPriority());
        }
        if (updatedTicket.getResponse() != null) {
            existingTicket.setResponse(updatedTicket.getResponse());
        }
        if (updatedTicket.getStatus() != null) {
            existingTicket.setStatus(updatedTicket.getStatus());
        }

        return ResponseEntity.ok(ticketRepository.save(existingTicket));

    }

    // DELETE TICKET
    @DeleteMapping("/ticket/{id}")
    public ResponseEntity<String> deleteTicket(@PathVariable Long id) {
        if (!ticketRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        ticketRepository.deleteById(id);

        return ResponseEntity.ok("Ticket Deleted Successfully");
    }
}
