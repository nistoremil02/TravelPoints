package demo.backend.repositories;

import demo.backend.entities.ObjectiveMongo;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.geo.Point;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.Metrics;

import java.util.List;


@Repository
public interface ObjectiveMongoRepository extends MongoRepository<ObjectiveMongo, String> {
    List<ObjectiveMongo> findByLocationNear(Point location, Distance distance);
}
