// =============================================================================
// Task 2 | API Automation: Pokémon List Validation
// Endpoint: GET /pokemon
// =============================================================================

const BASE_URL = Cypress.env('pokeApiBaseUrl') || 'https://pokeapi.co/api/v2';

describe('PokeAPI – Pokémon List | GET /pokemon', () => {

  // ── Response Contract ───────────────────────────────────────────────────────

  context('Response Contract', () => {
    it('should return HTTP 200', () => {
      cy.request(`${BASE_URL}/pokemon`).its('status').should('eq', 200);
    });

    it('should return JSON content-type', () => {
      cy.request(`${BASE_URL}/pokemon`)
        .its('headers.content-type')
        .should('include', 'application/json');
    });

    it('should include all required top-level fields', () => {
      cy.request(`${BASE_URL}/pokemon`).then(({ body }) => {
        expect(body).to.have.all.keys('count', 'next', 'previous', 'results');
      });
    });
  });

  // ── Default Pagination ──────────────────────────────────────────────────────

  context('Default Pagination', () => {
    let body;

    before(() => {
      cy.request(`${BASE_URL}/pokemon`).then((res) => {
        body = res.body;
      });
    });

    it('should return exactly 20 results by default', () => {
      expect(body.results).to.have.length(20);
    });

    it('should return a total count greater than 1000', () => {
      expect(body.count).to.be.greaterThan(1000);
    });

    it('should provide a next page URL', () => {
      expect(body.next).to.be.a('string').and.include('/pokemon?');
    });

    it('should have null previous on the first page', () => {
      expect(body.previous).to.be.null;
    });
  });

  // ── Result Item Schema ──────────────────────────────────────────────────────

  context('Result Item Schema', () => {
    it('each result should have a name and a url', () => {
      cy.request(`${BASE_URL}/pokemon`).then(({ body }) => {
        body.results.forEach((pokemon) => {
          expect(pokemon).to.have.all.keys('name', 'url');
          expect(pokemon.name).to.be.a('string').and.not.empty;
          expect(pokemon.url).to.be.a('string').and.include('/pokemon/');
        });
      });
    });

    it('the first result should be bulbasaur', () => {
      cy.request(`${BASE_URL}/pokemon`).then(({ body }) => {
        expect(body.results[0].name).to.eq('bulbasaur');
      });
    });

    it('each result URL should point to a unique numeric ID', () => {
      cy.request(`${BASE_URL}/pokemon`).then(({ body }) => {
        const ids = body.results.map((p) => {
          const match = p.url.match(/\/pokemon\/(\d+)\//);
          return match ? parseInt(match[1], 10) : null;
        });
        // All IDs must be valid numbers
        ids.forEach((id) => expect(id).to.be.a('number').and.greaterThan(0));
        // All IDs must be unique
        const uniqueIds = [...new Set(ids)];
        expect(uniqueIds).to.have.length(ids.length);
      });
    });
  });

  // ── Custom Pagination Parameters ────────────────────────────────────────────

  context('Custom Pagination Parameters', () => {
    it('should respect the limit query parameter', () => {
      cy.request(`${BASE_URL}/pokemon?limit=5`).then(({ body }) => {
        expect(body.results).to.have.length(5);
      });
    });

    it('should respect the offset query parameter', () => {
      cy.request(`${BASE_URL}/pokemon?offset=20&limit=5`).then(({ body }) => {
        // With offset=20, the first result should be ratata (pokémon #21)
        expect(body.results[0].name).to.eq('spearow');
      });
    });

    it('should return a previous page link when offset > 0', () => {
      cy.request(`${BASE_URL}/pokemon?offset=20`).then(({ body }) => {
        expect(body.previous).to.be.a('string').and.include('/pokemon?');
      });
    });

    it('should return empty results for an offset beyond total count', () => {
      cy.request(`${BASE_URL}/pokemon?offset=999999`).then(({ body }) => {
        expect(body.results).to.have.length(0);
        expect(body.next).to.be.null;
      });
    });
  });

  // ── Edge Cases ──────────────────────────────────────────────────────────────

  context('Edge Cases', () => {
    it('should return 200 for limit=1', () => {
      cy.request(`${BASE_URL}/pokemon?limit=1`).then(({ body }) => {
        expect(body.results).to.have.length(1);
        expect(body.results[0].name).to.eq('bulbasaur');
      });
    });

    it('should handle limit=100 and return 100 results', () => {
      cy.request(`${BASE_URL}/pokemon?limit=100`).then(({ body }) => {
        expect(body.results).to.have.length(100);
      });
    });
  });
});
